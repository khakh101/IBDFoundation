-- Round six: staff with their own permissions, a live chat, notes members keep in their account,
-- newsletter audiences and the figures for the team.

-- ── staff: founders may do everything and never expire, others get what they are given ──
alter table public.staff
  add column name text not null default '' check (char_length(name) <= 80),
  add column founder boolean not null default false,
  add column access text[] not null default '{}' check (access <@ array['chat', 'feedback', 'messages', 'members', 'professionals', 'materials', 'newsletter', 'numbers']),
  add column expires_on date,
  add column seen_at timestamptz,
  add check (not founder or expires_on is null);
update public.staff set founder = (role = 'admin'), access = case when role = 'moderator' then array['feedback'] else '{}' end;

create function public.staff_can(p text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff s where s.email = private.my_email()
    and (s.founder or (p = any (s.access) and (s.expires_on is null or s.expires_on >= current_date))))
$$;

create function public.my_staff() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('name', s.name, 'founder', s.founder, 'access', s.access, 'expires_on', s.expires_on)
  from public.staff s where s.email = private.my_email() and (s.founder or s.expires_on is null or s.expires_on >= current_date)
$$;

-- the website before this migration still asks for a role
create or replace function public.staff_role() returns text
language sql stable security definer set search_path = '' as $$
  select case when s.founder then 'admin' when 'feedback' = any (s.access) then 'moderator' end
  from public.staff s where s.email = private.my_email() and (s.founder or s.expires_on is null or s.expires_on >= current_date)
$$;
alter table public.staff drop column role;

drop policy "staff read feedback" on public.page_feedback;
drop policy "staff settle feedback" on public.page_feedback;
drop policy "admins read messages" on public.contact_messages;
drop policy "admins settle messages" on public.contact_messages;
drop policy "admins read members" on public.members;
drop policy "admins note a posted kit" on public.members;
drop policy "admins read professionals" on public.pro_members;
drop policy "admins add professionals" on public.pro_members;
drop policy "admins renew professionals" on public.pro_members;
drop policy "admins read requests" on public.material_requests;
drop policy "admins move requests on" on public.material_requests;
create policy "staff read feedback" on public.page_feedback for select to authenticated using ((select public.staff_can('feedback')));
create policy "staff settle feedback" on public.page_feedback for update to authenticated using ((select public.staff_can('feedback'))) with check ((select public.staff_can('feedback')));
create policy "staff read messages" on public.contact_messages for select to authenticated using ((select public.staff_can('messages')));
create policy "staff settle messages" on public.contact_messages for update to authenticated using ((select public.staff_can('messages'))) with check ((select public.staff_can('messages')));
create policy "staff read members" on public.members for select to authenticated using ((select public.staff_can('members')));
create policy "staff note a posted kit" on public.members for update to authenticated using ((select public.staff_can('members'))) with check ((select public.staff_can('members')));
create policy "staff read professionals" on public.pro_members for select to authenticated using ((select public.staff_can('professionals')));
create policy "staff add professionals" on public.pro_members for insert to authenticated with check ((select public.staff_can('professionals')));
create policy "staff renew professionals" on public.pro_members for update to authenticated using ((select public.staff_can('professionals'))) with check ((select public.staff_can('professionals')));
create policy "staff read requests" on public.material_requests for select to authenticated using ((select public.staff_can('materials')));
create policy "staff move requests on" on public.material_requests for update to authenticated using ((select public.staff_can('materials'))) with check ((select public.staff_can('materials')));

-- 'team' is on nobody's list, so only founders pass
grant select on public.staff to authenticated;
create policy "founders see the team" on public.staff for select to authenticated using ((select public.staff_can('team')));

create function public.save_staff(p_email text, p_name text, p_founder boolean, p_access text[], p_expires date) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not public.staff_can('team') then return 'closed'; end if;
  -- a founder cannot step down alone, so there is always one left
  if lower(trim(p_email)) = private.my_email() and not p_founder then return 'self'; end if;
  insert into public.staff (email, name, founder, access, expires_on)
  values (lower(trim(p_email)), trim(p_name), p_founder, case when p_founder then '{}' else p_access end, case when p_founder then null else p_expires end)
  on conflict (email) do update set name = excluded.name, founder = excluded.founder, access = excluded.access, expires_on = excluded.expires_on;
  return 'ok';
end $$;

create function public.remove_staff(p_email text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not public.staff_can('team') then return 'closed'; end if;
  if lower(p_email) = private.my_email() then return 'self'; end if;
  delete from public.staff where email = lower(p_email);
  return 'ok';
end $$;

-- founders have the professional library and a membership without an end
create or replace function public.pro_paid_until() returns date
language sql stable security definer set search_path = '' as $$
  select case when exists (select 1 from public.staff s where s.email = private.my_email() and s.founder) then date '9999-12-31'
    else (select m.paid_until from public.pro_members m where m.email = private.my_email()) end
$$;
create or replace function public.my_membership() returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(m) - 'consent_version'
    || case when exists (select 1 from public.staff s where s.email = m.email and s.founder) then '{"renews_on": "9999-12-31"}'::jsonb else '{}'::jsonb end
  from public.members m where m.email = private.my_email()
$$;

-- ── notes about their health that a member chooses to keep in the account ──
-- No policy and no staff function: nobody on the team can read these through the website.
alter table public.members add column keeps_since timestamptz;
create table public.member_saves (
  email text not null references public.members (email) on delete cascade on update cascade,
  kind text not null check (kind in ('day', 'weight', 'body', 'medicines', 'questions')),
  key text not null default '' check (key ~ '^([0-9]{4}-[0-9]{2}-[0-9]{2})?$'),
  data jsonb not null check (octet_length(data::text) <= 12000),
  updated_at timestamptz not null default now(),
  primary key (email, kind, key)
);
alter table public.member_saves enable row level security;
revoke all on public.member_saves from anon, authenticated;

create function public.my_saves() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('on', m.keeps_since is not null, 'rows', coalesce(
    (select jsonb_object_agg(k.kind, k.rows) from (select s.kind, jsonb_object_agg(s.key, s.data) as rows from public.member_saves s where s.email = m.email group by s.kind) k), '{}'::jsonb))
  from public.members m where m.email = private.my_email()
$$;

-- items: [{kind, key, data}]; data null takes the item away
create function public.save_mine(p_items jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare me text := private.my_email();
begin
  if not exists (select 1 from public.members where email = me and keeps_since is not null) then return 'off'; end if;
  if jsonb_array_length(p_items) > 1500 then return 'full'; end if;
  delete from public.member_saves s using jsonb_array_elements(p_items) i
  where s.email = me and s.kind = i->>'kind' and s.key = coalesce(i->>'key', '') and jsonb_typeof(i->'data') = 'null';
  insert into public.member_saves (email, kind, key, data)
  select me, i->>'kind', coalesce(i->>'key', ''), i->'data' from jsonb_array_elements(p_items) i where jsonb_typeof(i->'data') <> 'null'
  on conflict (email, kind, key) do update set data = excluded.data, updated_at = now();
  if (select count(*) from public.member_saves where email = me) > 8000 then raise exception 'too many notes'; end if;
  return 'ok';
end $$;

create function public.keep_mine(p_on boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me text := private.my_email();
begin
  update public.members set keeps_since = case when p_on then coalesce(keeps_since, now()) end where email = me;
  if not found then return false; end if;
  if not p_on then delete from public.member_saves where email = me; end if;
  return true;
end $$;

-- ── live chat between a member and the volunteers: one conversation each ──
create table public.chat_threads (
  id uuid primary key default gen_random_uuid(),
  email text not null unique references public.members (email) on delete cascade on update cascade,
  status text not null default 'open' check (status in ('open', 'team', 'closed')), -- team: a founder should look
  waiting boolean not null default true, -- the member wrote last
  last_at timestamptz not null default now(),
  member_seen_at timestamptz not null default now()
);
create table public.chat_messages (
  id bigint generated always as identity primary key,
  thread_id uuid not null references public.chat_threads (id) on delete cascade,
  from_member boolean not null,
  name text not null default '',
  body text not null check (char_length(body) between 1 and 2000),
  at timestamptz not null default now()
);
create index chat_messages_thread_idx on public.chat_messages (thread_id, id);
alter table public.chat_threads enable row level security;
alter table public.chat_messages enable row level security;
revoke all on public.chat_threads, public.chat_messages from anon, authenticated;

create function private.chat_lines(p_thread uuid, p_after bigint) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'mine', m.from_member, 'name', m.name, 'body', m.body, 'at', m.at) order by m.id), '[]'::jsonb)
  from (select * from public.chat_messages where thread_id = p_thread and id > p_after order by id desc limit 300) m
$$;
revoke all on function private.chat_lines(uuid, bigint) from public, anon, authenticated;

create function public.my_chat(p_after bigint default 0) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare t public.chat_threads;
begin
  update public.chat_threads set member_seen_at = now() where email = private.my_email() returning * into t;
  return jsonb_build_object('status', t.status, 'lines', private.chat_lines(t.id, p_after),
    'online', exists (select 1 from public.staff s where s.seen_at > now() - interval '90 seconds'
      and (s.founder or ('chat' = any (s.access) and (s.expires_on is null or s.expires_on >= current_date)))));
end $$;

create function public.my_chat_unread() returns int
language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.chat_threads t join public.chat_messages m on m.thread_id = t.id
  where t.email = private.my_email() and not m.from_member and m.at > t.member_seen_at
$$;

create function public.say_in_chat(p_body text) returns text
language plpgsql security definer set search_path = '' as $$
declare me text := private.my_email(); t uuid;
begin
  if not exists (select 1 from public.members where email = me) then return 'closed'; end if;
  insert into public.chat_threads (email) values (me)
  on conflict (email) do update set waiting = true, last_at = now(), member_seen_at = now(),
    status = case when public.chat_threads.status = 'closed' then 'open' else public.chat_threads.status end
  returning id into t;
  if (select count(*) from public.chat_messages where thread_id = t and from_member and at > now() - interval '1 hour') >= 60 then return 'limited'; end if;
  insert into public.chat_messages (thread_id, from_member, body) values (t, true, trim(p_body));
  return 'ok';
end $$;

create function public.delete_my_chat() returns void
language sql security definer set search_path = '' as $$ delete from public.chat_threads where email = private.my_email() $$;

-- volunteers see a first name and an initial, never the address or the reason somebody joined
create function public.chat_list() returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not public.staff_can('chat') then return null; end if;
  update public.staff set seen_at = now() where email = private.my_email();
  return (select coalesce(jsonb_agg(x order by x.waiting desc, x.last_at desc), '[]'::jsonb) from (
    select t.id, m.first_name || ' ' || left(m.last_name, 1) as name, t.status, t.waiting and t.status <> 'closed' as waiting, t.last_at,
      (select left(c.body, 90) from public.chat_messages c where c.thread_id = t.id order by c.id desc limit 1) as last
    from public.chat_threads t join public.members m on m.email = t.email order by t.last_at desc limit 200) x);
end $$;

create function public.chat_read(p_id uuid, p_after bigint default 0) returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when public.staff_can('chat') then private.chat_lines(p_id, p_after) end
$$;

create function public.chat_reply(p_id uuid, p_body text) returns text
language plpgsql security definer set search_path = '' as $$
declare who text;
begin
  if not public.staff_can('chat') then return 'closed'; end if;
  update public.chat_threads set waiting = false, last_at = now(), status = case when status = 'closed' then 'open' else status end where id = p_id;
  if not found then return 'gone'; end if;
  select coalesce(nullif(split_part(s.name, ' ', 1), ''), 'Volunteer') into who from public.staff s where s.email = private.my_email();
  insert into public.chat_messages (thread_id, from_member, name, body) values (p_id, false, who, trim(p_body));
  return 'ok';
end $$;

create function public.chat_mark(p_id uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.staff_can('chat') then update public.chat_threads set status = p_status where id = p_id; end if;
end $$;

-- ── newsletter: one person behind several addresses, audiences, issues ──
alter table public.newsletter_signups add column linked_to text check (linked_to <> email);
create table public.newsletter_groups (
  name text primary key check (char_length(name) between 1 and 60),
  kinds text[] not null check (cardinality(kinds) > 0)
);
create table public.newsletter_issues (
  id uuid primary key default gen_random_uuid(),
  subject text not null check (char_length(subject) between 1 and 150),
  body text not null check (char_length(body) between 1 and 20000),
  kinds text[] not null check (cardinality(kinds) > 0),
  sent int not null default 0,
  done boolean not null default false,
  created_at timestamptz not null default now()
);
-- who has had an issue while it is going out, so that nobody gets it twice; emptied when it is done
create table public.newsletter_deliveries (
  issue_id uuid not null references public.newsletter_issues (id) on delete cascade,
  email text not null,
  primary key (issue_id, email)
);
alter table public.newsletter_groups enable row level security;
alter table public.newsletter_issues enable row level security;
alter table public.newsletter_deliveries enable row level security;
revoke all on public.newsletter_groups, public.newsletter_issues, public.newsletter_deliveries from anon, authenticated;
grant select, insert, delete on public.newsletter_groups, public.newsletter_deliveries to authenticated;
grant select, insert (subject, body, kinds), update (sent, done) on public.newsletter_issues to authenticated;
create policy "newsletter groups" on public.newsletter_groups for all to authenticated using ((select public.staff_can('newsletter'))) with check ((select public.staff_can('newsletter')));
create policy "newsletter issues" on public.newsletter_issues for all to authenticated using ((select public.staff_can('newsletter'))) with check ((select public.staff_can('newsletter')));
create policy "newsletter deliveries" on public.newsletter_deliveries for all to authenticated using ((select public.staff_can('newsletter'))) with check ((select public.staff_can('newsletter')));

create function public.newsletter_people() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when public.staff_can('newsletter') then jsonb_build_object(
    'signups', (select coalesce(jsonb_agg(jsonb_build_object('email', n.email, 'since', n.created_at, 'linked_to', n.linked_to,
        -- somebody who has logged in has proven that the address is theirs
        'status', case when n.status = 'pending' and exists (select 1 from auth.users u where lower(u.email) = n.email and u.email_confirmed_at is not null) then 'confirmed' else n.status end)
        order by n.created_at desc), '[]'::jsonb) from public.newsletter_signups n),
    'accounts', (select coalesce(jsonb_agg(jsonb_build_object('email', coalesce(m.email, p.email), 'name', coalesce(m.first_name || ' ' || m.last_name, p.name),
        'reason', m.reason, 'pro', p.email is not null)), '[]'::jsonb) from public.members m full join public.pro_members p on p.email = m.email)
  ) end
$$;

create function public.link_newsletter(p_email text, p_account text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.staff_can('newsletter') then return false; end if;
  if p_account is not null and not exists (select 1 from public.members where email = p_account) and not exists (select 1 from public.pro_members where email = p_account) then return false; end if;
  update public.newsletter_signups set linked_to = p_account where email = p_email;
  return found;
end $$;

-- The links in our emails are signed by the website. It proves itself with a secret of which only the hash is here.
create table private.settings (key text primary key, value text not null);
alter table private.settings enable row level security;
create function public.set_newsletter(p_email text, p_on boolean, p_secret text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from private.settings where key = 'newsletter_secret' and value = encode(sha256(convert_to(p_secret, 'UTF8')), 'hex')) then return false; end if;
  update public.newsletter_signups set status = case when p_on then 'confirmed' else 'unsubscribed' end where email = lower(p_email);
  update public.members set newsletter = p_on where email = lower(p_email);
  return true;
end $$;

create or replace function public.leave_membership() returns void
language plpgsql security definer set search_path = '' as $$
declare me text := private.my_email();
begin
  delete from public.members where email = me;
  delete from public.newsletter_signups where email = me or linked_to = me;
end $$;

-- ── figures ──
-- A member who leaves is deleted, so comings and goings are counted by month, without names.
create table private.tallies (month date not null, what text not null, n int not null, primary key (month, what));
alter table private.tallies enable row level security;
insert into private.tallies select date_trunc('month', joined_on)::date, 'joined', count(*) from public.members group by 1;
create function private.tally() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into private.tallies values (date_trunc('month', now())::date, tg_argv[0], 1)
  on conflict (month, what) do update set n = private.tallies.n + 1;
  return null;
end $$;
create trigger joined after insert on public.members for each row execute function private.tally('joined');
create trigger left_us after delete on public.members for each row execute function private.tally('left');
create trigger renewed after update of renews_on on public.members for each row when (new.renews_on > old.renews_on) execute function private.tally('renewed');

create function public.staff_numbers() returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when public.staff_can('numbers') then jsonb_build_object(
    'members', (select jsonb_build_object('now', count(*) filter (where renews_on >= current_date), 'ended', count(*) filter (where renews_on < current_date),
        'new30', count(*) filter (where joined_on > current_date - 30), 'ending30', count(*) filter (where renews_on between current_date and current_date + 30),
        'kits', count(*) filter (where wants_kit and kit_sent_on is null), 'kitsSent', count(*) filter (where kit_sent_on is not null)) from public.members),
    'reasons', (select coalesce(jsonb_object_agg(reason, n), '{}'::jsonb) from (select reason, count(*) n from public.members where renews_on >= current_date group by reason) r),
    'pros', (select jsonb_build_object('now', count(*) filter (where paid_until >= current_date), 'ended', count(*) filter (where paid_until < current_date),
        'ending30', count(*) filter (where paid_until between current_date and current_date + 30)) from public.pro_members),
    'months', (select jsonb_agg(jsonb_build_object('month', to_char(m, 'YYYY-MM'),
        'joined', coalesce((select n from private.tallies where month = m and what = 'joined'), 0), 'left', coalesce((select n from private.tallies where month = m and what = 'left'), 0),
        'renewed', coalesce((select n from private.tallies where month = m and what = 'renewed'), 0)) order by m)
        from generate_series(date_trunc('month', now()) - interval '11 months', date_trunc('month', now()), interval '1 month') g, lateral (select g::date m) d),
    'chat', (select jsonb_build_object('waiting', count(*) filter (where waiting and status <> 'closed'), 'open', count(*) filter (where status <> 'closed')) from public.chat_threads),
    'feedback', (select jsonb_build_object('useful', count(*) filter (where useful), 'all', count(*)) from public.page_feedback),
    'messages', (select count(*) from public.contact_messages where not handled),
    'materials', (select jsonb_build_object('waiting', count(*) filter (where status <> 'sent'), 'packs', coalesce(sum(packs) filter (where status = 'sent'), 0)) from public.material_requests)
  ) end
$$;

revoke all on function public.staff_can(text), public.my_staff(), public.save_staff(text, text, boolean, text[], date), public.remove_staff(text), public.my_saves(), public.save_mine(jsonb),
  public.keep_mine(boolean), public.my_chat(bigint), public.my_chat_unread(), public.say_in_chat(text), public.delete_my_chat(), public.chat_list(), public.chat_read(uuid, bigint), public.chat_reply(uuid, text),
  public.chat_mark(uuid, text), public.newsletter_people(), public.link_newsletter(text, text), public.set_newsletter(text, boolean, text), public.staff_numbers(), private.tally() from public, anon, authenticated;
grant execute on function public.staff_can(text), public.my_staff(), public.save_staff(text, text, boolean, text[], date), public.remove_staff(text), public.my_saves(), public.save_mine(jsonb),
  public.keep_mine(boolean), public.my_chat(bigint), public.my_chat_unread(), public.say_in_chat(text), public.delete_my_chat(), public.chat_list(), public.chat_read(uuid, bigint), public.chat_reply(uuid, text),
  public.chat_mark(uuid, text), public.newsletter_people(), public.link_newsletter(text, text), public.staff_numbers() to authenticated;
grant execute on function public.set_newsletter(text, boolean, text) to anon;
