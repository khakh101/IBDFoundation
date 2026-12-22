-- Free yearly membership, page feedback, and the people who look after both.
-- Why someone joined can reveal a health condition, so members are treated as sensitive:
-- the public key may add one row through a function and read nothing back.

create table public.members (
  email text primary key check (email = lower(email) and char_length(email) between 3 and 254 and email like '%_@_%'),
  first_name text not null check (char_length(first_name) between 1 and 80),
  last_name text not null check (char_length(last_name) between 1 and 80),
  address text not null default '' check (char_length(address) <= 400),
  postcode text not null default '' check (char_length(postcode) <= 12),
  reason text not null check (reason in ('ibd', 'waiting', 'carer', 'family', 'supporter', 'unsaid')),
  wants_kit boolean not null default false,
  kit_sent_on date,
  newsletter boolean not null default false,
  consent_version text not null check (char_length(consent_version) between 1 and 40),
  joined_on date not null default current_date,
  renews_on date not null default (current_date + interval '1 year')::date,
  -- a kit can only be posted to somebody whose address we have
  check (not wants_kit or (address <> '' and postcode <> ''))
);

create table public.page_feedback (
  id uuid primary key default gen_random_uuid(),
  page text not null check (page ~ '^/[a-z0-9/-]{0,120}$'),
  useful boolean not null,
  -- 1 to 5; for length 3 is just right, for the other two 5 is best
  length smallint check (length between 1 and 5),
  clarity smallint check (clarity between 1 and 5),
  answered smallint check (answered between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 2000),
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
create index page_feedback_created_idx on public.page_feedback (created_at desc);

-- A moderator sees feedback. An admin also sees messages and members.
create table public.staff (
  email text primary key check (email = lower(email) and char_length(email) between 3 and 254),
  role text not null check (role in ('moderator', 'admin'))
);

alter table public.members enable row level security;
alter table public.page_feedback enable row level security;
alter table public.staff enable row level security;
revoke all on public.members, public.page_feedback, public.staff from anon, authenticated;

-- The confirmed address of whoever is signed in, or null.
create function private.my_email() returns text
language sql stable security definer set search_path = '' as $$
  select lower(u.email) from auth.users u where u.id = (select auth.uid()) and u.email_confirmed_at is not null
$$;
revoke all on function private.my_email() from public, anon, authenticated;

-- ── what a visitor can do ────────────────────────────────────────────────────

create function public.join_members(
  p_first text, p_last text, p_email text, p_address text, p_postcode text, p_reason text,
  p_kit boolean, p_newsletter boolean, p_consent_version text, p_client text
) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.allow_form(p_client) then return 'limited'; end if;
  -- an address that is already a member gets the same answer and keeps its own details
  insert into public.members (email, first_name, last_name, address, postcode, reason, wants_kit, newsletter, consent_version)
  values (lower(trim(p_email)), trim(p_first), trim(p_last), trim(p_address), upper(trim(p_postcode)), p_reason, p_kit, p_newsletter, p_consent_version)
  on conflict (email) do nothing;
  if p_newsletter then
    insert into public.newsletter_signups (email, consent_version)
    values (lower(trim(p_email)), p_consent_version) on conflict (email) do nothing;
  end if;
  return 'ok';
end $$;

create function public.send_feedback(
  p_page text, p_useful boolean, p_length int, p_clarity int, p_answered int, p_comment text, p_client text
) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.allow_form(p_client) then return 'limited'; end if;
  insert into public.page_feedback (page, useful, length, clarity, answered, comment)
  values (p_page, p_useful, p_length, p_clarity, p_answered, trim(coalesce(p_comment, '')));
  return 'ok';
end $$;

revoke all on function public.join_members(text, text, text, text, text, text, boolean, boolean, text, text) from public, anon, authenticated;
revoke all on function public.send_feedback(text, boolean, int, int, int, text, text) from public, anon, authenticated;
grant execute on function public.join_members(text, text, text, text, text, text, boolean, boolean, text, text) to anon;
grant execute on function public.send_feedback(text, boolean, int, int, int, text, text) to anon;

-- ── what a signed-in member can do, only ever to their own row ───────────────

create function public.my_membership() returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(m) - 'consent_version' from public.members m where m.email = private.my_email()
$$;

-- Free. Possible from 60 days before the end, and any time after it.
create function public.renew_membership() returns date
language sql security definer set search_path = '' as $$
  update public.members set renews_on = (greatest(renews_on, current_date) + interval '1 year')::date
  where email = private.my_email() and renews_on <= current_date + 60
  returning renews_on
$$;

create function public.update_membership(p_first text, p_last text, p_address text, p_postcode text, p_kit boolean, p_newsletter boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me text := private.my_email();
begin
  update public.members set first_name = trim(p_first), last_name = trim(p_last), address = trim(p_address),
    postcode = upper(trim(p_postcode)), wants_kit = p_kit, newsletter = p_newsletter
  where email = me;
  if not found then return false; end if;
  if p_newsletter then
    insert into public.newsletter_signups (email, consent_version, status) values (me, 'member-portal', 'confirmed')
    on conflict (email) do update set status = 'confirmed';
  else
    update public.newsletter_signups set status = 'unsubscribed' where email = me;
  end if;
  return true;
end $$;

create function public.leave_membership() returns void
language plpgsql security definer set search_path = '' as $$
declare me text := private.my_email();
begin
  delete from public.members where email = me;
  delete from public.newsletter_signups where email = me;
end $$;

create function public.staff_role() returns text
language sql stable security definer set search_path = '' as $$
  select s.role from public.staff s where s.email = private.my_email()
$$;

revoke all on function public.my_membership(), public.renew_membership(), public.leave_membership(), public.staff_role(),
  public.update_membership(text, text, text, text, boolean, boolean) from public, anon;
grant execute on function public.my_membership(), public.renew_membership(), public.leave_membership(), public.staff_role(),
  public.update_membership(text, text, text, text, boolean, boolean) to authenticated;

-- ── what staff can do ────────────────────────────────────────────────────────

grant select, update (handled) on public.page_feedback, public.contact_messages to authenticated;
grant select, update (kit_sent_on) on public.members to authenticated;
grant select, insert (email, name, paid_until), update (name, paid_until) on public.pro_members to authenticated;

create policy "staff read feedback" on public.page_feedback for select to authenticated using ((select public.staff_role()) is not null);
create policy "staff settle feedback" on public.page_feedback for update to authenticated
  using ((select public.staff_role()) is not null) with check ((select public.staff_role()) is not null);
create policy "admins read messages" on public.contact_messages for select to authenticated using ((select public.staff_role()) = 'admin');
create policy "admins settle messages" on public.contact_messages for update to authenticated
  using ((select public.staff_role()) = 'admin') with check ((select public.staff_role()) = 'admin');
create policy "admins read members" on public.members for select to authenticated using ((select public.staff_role()) = 'admin');
create policy "admins note a posted kit" on public.members for update to authenticated
  using ((select public.staff_role()) = 'admin') with check ((select public.staff_role()) = 'admin');
create policy "admins read professionals" on public.pro_members for select to authenticated using ((select public.staff_role()) = 'admin');
create policy "admins add professionals" on public.pro_members for insert to authenticated with check ((select public.staff_role()) = 'admin');
create policy "admins renew professionals" on public.pro_members for update to authenticated
  using ((select public.staff_role()) = 'admin') with check ((select public.staff_role()) = 'admin');
