-- Newsletter signups. An address on this list can imply a health condition, so treat it as
-- sensitive: the public key may add a row and nothing else (no reading, changing or deleting).
create table public.newsletter_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null unique
    check (email = lower(email) and char_length(email) between 3 and 254 and email like '%_@_%'),
  -- becomes 'confirmed' once the person clicks the link in a confirmation email (not built yet)
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'unsubscribed')),
  consent_version text not null check (char_length(consent_version) between 1 and 40),
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

comment on table public.newsletter_signups is 'Newsletter signups. Sensitive: membership can imply a health condition.';

alter table public.newsletter_signups enable row level security;

revoke all on public.newsletter_signups from anon, authenticated;
-- Column-level: status and the timestamps always take their defaults.
grant insert (email, consent_version) on public.newsletter_signups to anon;

create policy newsletter_signup on public.newsletter_signups
  for insert to anon with check (status = 'pending');
