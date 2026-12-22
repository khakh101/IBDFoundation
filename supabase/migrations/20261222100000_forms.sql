-- Newsletter signups and contact messages. Being on this list, or writing to us, can imply a health
-- condition, so both tables are treated as sensitive: the public key cannot touch them at all. It
-- may call two functions, which check the input, apply a rate limit and add one row.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.newsletter_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null unique
    check (email = lower(email) and char_length(email) between 3 and 254 and email like '%_@_%'),
  -- becomes 'confirmed' once the person clicks the link in a confirmation email (not built yet)
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'unsubscribed')),
  consent_version text not null check (char_length(consent_version) between 1 and 40),
  created_at timestamptz not null default now()
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  topic text not null check (topic in ('general', 'membership', 'professional', 'volunteer', 'partner', 'donate', 'story', 'accessibility', 'correction', 'privacy')),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254 and email like '%_@_%'),
  message text not null check (char_length(message) between 1 and 4000),
  consent_version text not null check (char_length(consent_version) between 1 and 40),
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- client is a hash that changes daily; network addresses are never stored
create table private.form_hits (client text not null, at timestamptz not null default now());
create index form_hits_at_idx on private.form_hits (at);

alter table public.newsletter_signups enable row level security;
alter table public.contact_messages enable row level security;
alter table private.form_hits enable row level security;
revoke all on public.newsletter_signups, public.contact_messages from anon, authenticated;

-- False when this visitor (8 an hour) or everyone together (300 an hour) has sent too much.
create function private.allow_form(p_client text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  delete from private.form_hits where at < now() - interval '1 day';
  if (select count(*) from private.form_hits where client = left(p_client, 64) and at > now() - interval '1 hour') >= 8
     or (select count(*) from private.form_hits where at > now() - interval '1 hour') >= 300 then
    return false;
  end if;
  insert into private.form_hits (client) values (left(p_client, 64));
  return true;
end $$;
revoke all on function private.allow_form(text) from public, anon, authenticated;

create function public.join_newsletter(p_email text, p_consent_version text, p_client text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.allow_form(p_client) then return 'limited'; end if;
  -- an address already on the list gets the same answer, so nobody can find out who signed up
  insert into public.newsletter_signups (email, consent_version)
  values (lower(trim(p_email)), p_consent_version) on conflict (email) do nothing;
  return 'ok';
end $$;

create function public.send_message(p_topic text, p_name text, p_email text, p_message text, p_consent_version text, p_client text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.allow_form(p_client) then return 'limited'; end if;
  insert into public.contact_messages (topic, name, email, message, consent_version)
  values (p_topic, trim(p_name), lower(trim(p_email)), trim(p_message), p_consent_version);
  return 'ok';
end $$;

revoke all on function public.join_newsletter(text, text, text) from public, anon, authenticated;
revoke all on function public.send_message(text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.join_newsletter(text, text, text) to anon;
grant execute on function public.send_message(text, text, text, text, text, text) to anon;
