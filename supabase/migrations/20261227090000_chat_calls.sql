-- Round nine: the chat follows members around the site and calls the team by email when nobody is there;
-- questions can hold the answers somebody noted.

-- The website proves itself with the secret whose hash is in private.settings. Without it, nobody who is
-- signed in can use these functions to learn an address.
create function private.from_website(p_secret text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.settings where key = 'newsletter_secret' and value = encode(sha256(convert_to(p_secret, 'UTF8')), 'hex'))
$$;
create function private.desk_open() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s where s.seen_at > now() - interval '90 seconds'
    and (s.founder or ('chat' = any (s.access) and (s.expires_on is null or s.expires_on >= current_date))))
$$;
revoke all on function private.from_website(text), private.desk_open() from public, anon, authenticated;

alter table public.chat_threads
  add column team_told_at timestamptz, -- we emailed the team about what the member wrote last
  add column member_told_at timestamptz; -- we emailed the member that there is an answer

-- What the button on every page needs. Looking at it does not count as having read the answer.
create function public.my_chat_peek() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'member', exists (select 1 from public.members where email = private.my_email()),
    'unread', public.my_chat_unread(),
    'talking', exists (select 1 from public.chat_threads where email = private.my_email() and status <> 'closed'),
    'waiting', case when public.staff_can('chat') then (select count(*) from public.chat_threads where waiting and status <> 'closed') end)
$$;

-- Whom to email about a member's message: nobody while the desk is open, and at most once in 15 minutes for all chats.
create function public.chat_call_team(p_secret text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare t public.chat_threads; before timestamptz;
begin
  if not private.from_website(p_secret) then return null; end if;
  select * into t from public.chat_threads where email = private.my_email() for update;
  if not found or not t.waiting then return null; end if;
  if private.desk_open() then return '{"told": false, "to": []}'; end if;
  if t.team_told_at > now() - interval '12 hours' then return '{"told": true, "to": []}'; end if;
  update public.chat_threads set team_told_at = now() where id = t.id;
  insert into private.settings (key, value) values ('team_told_at', '-infinity') on conflict (key) do nothing;
  select value::timestamptz into before from private.settings where key = 'team_told_at' for update;
  if before > now() - interval '15 minutes' then return '{"told": true, "to": []}'; end if;
  update private.settings set value = now()::text where key = 'team_told_at';
  return jsonb_build_object('told', true, 'to', (select coalesce(jsonb_agg(s.email), '[]'::jsonb) from (
    select email from public.staff where founder or ('chat' = any (access) and (expires_on is null or expires_on >= current_date))
    order by founder desc, email limit 20) s));
end $$;
-- the email did not go out: the next message may try again
create function public.chat_call_failed(p_secret text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.from_website(p_secret) then return; end if;
  update public.chat_threads set team_told_at = null where email = private.my_email();
  update private.settings set value = '-infinity' where key = 'team_told_at';
end $$;

-- The address of a member who has left before the answer came. Once per absence.
create function public.chat_call_member(p_id uuid, p_secret text) returns text
language plpgsql security definer set search_path = '' as $$
declare who text;
begin
  if not public.staff_can('chat') or not private.from_website(p_secret) then return null; end if;
  update public.chat_threads set member_told_at = now()
  where id = p_id and not waiting and member_seen_at < now() - interval '1 minute' and (member_told_at is null or member_told_at < member_seen_at)
  returning email into who;
  return who;
end $$;

create or replace function public.my_chat(p_after bigint default 0) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare t public.chat_threads;
begin
  update public.chat_threads set member_seen_at = now() where email = private.my_email() returning * into t;
  return jsonb_build_object('status', t.status, 'lines', private.chat_lines(t.id, p_after), 'online', private.desk_open(),
    'told', coalesce(t.waiting and t.team_told_at is not null, false));
end $$;

create or replace function public.chat_reply(p_id uuid, p_body text) returns text
language plpgsql security definer set search_path = '' as $$
declare who text;
begin
  if not public.staff_can('chat') then return 'closed'; end if;
  update public.chat_threads set waiting = false, team_told_at = null, last_at = now(), status = case when status = 'closed' then 'open' else status end where id = p_id;
  if not found then return 'gone'; end if;
  select coalesce(nullif(split_part(s.name, ' ', 1), ''), 'Volunteer') into who from public.staff s where s.email = private.my_email();
  insert into public.chat_messages (thread_id, from_member, name, body) values (p_id, false, who, trim(p_body));
  return 'ok';
end $$;

-- p_here: somebody is really at the desk, not only a forgotten tab. The website before this migration sends nothing.
drop function public.chat_list();
create function public.chat_list(p_here boolean default true) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not public.staff_can('chat') then return null; end if;
  if p_here then update public.staff set seen_at = now() where email = private.my_email(); end if;
  return (select coalesce(jsonb_agg(x order by x.waiting desc, x.last_at desc), '[]'::jsonb) from (
    select t.id, m.first_name || ' ' || left(m.last_name, 1) as name, t.status, t.waiting and t.status <> 'closed' as waiting, t.last_at,
      (select left(c.body, 90) from public.chat_messages c where c.thread_id = t.id order by c.id desc limit 1) as last
    from public.chat_threads t join public.members m on m.email = t.email order by t.last_at desc limit 200) x);
end $$;

revoke all on function public.my_chat_peek(), public.chat_call_team(text), public.chat_call_failed(text), public.chat_call_member(uuid, text), public.chat_list(boolean) from public, anon, authenticated;
grant execute on function public.my_chat_peek(), public.chat_call_team(text), public.chat_call_failed(text), public.chat_call_member(uuid, text), public.chat_list(boolean) to authenticated;

-- 50 questions with the answers noted beside them need more room than a day of the diary
alter table public.member_saves drop constraint member_saves_data_check;
alter table public.member_saves add constraint member_saves_data_check check (octet_length(data::text) <= case when kind = 'questions' then 150000 else 12000 end);
