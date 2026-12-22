-- More reasons to write to us, and the professional library behind a yearly membership.

alter table public.contact_messages drop constraint contact_messages_topic_check;
alter table public.contact_messages add constraint contact_messages_topic_check check (topic in (
  'general', 'membership', 'gift', 'hardship', 'letter', 'event', 'review', 'professional', 'volunteer',
  'partner', 'donate', 'story', 'accessibility', 'correction', 'privacy'));

-- Who may read the library. The foundation adds a row, or moves paid_until on a year, once the
-- yearly fee is in. Nobody can read or change this table through the website.
create table public.pro_members (
  email text primary key check (email = lower(email) and char_length(email) between 3 and 254 and email like '%_@_%'),
  name text not null default '',
  paid_until date not null,
  created_at timestamptz not null default now()
);

-- The library itself. It lives here and not in the code, because the code is public.
-- body is written like content/pages: settings between --- lines, then Markdown.
create table public.pro_pages (
  slug text primary key check (slug ~ '^[a-z0-9-]{1,80}$'),
  place int not null default 100,
  title text not null,
  summary text not null default '',
  body text not null,
  updated_at timestamptz not null default now()
);

alter table public.pro_members enable row level security;
alter table public.pro_pages enable row level security;
revoke all on public.pro_members, public.pro_pages from anon, authenticated;

-- The date the signed-in person's membership is paid until, or null. The address comes from their
-- sign-in and must have been confirmed by email.
create function public.pro_paid_until() returns date
language sql stable security definer set search_path = '' as $$
  select m.paid_until
  from auth.users u join public.pro_members m on m.email = lower(u.email)
  where u.id = (select auth.uid()) and u.email_confirmed_at is not null
$$;
revoke all on function public.pro_paid_until() from public, anon;
grant execute on function public.pro_paid_until() to authenticated;

grant select on public.pro_pages to authenticated;
create policy "paid members read the library" on public.pro_pages for select to authenticated
  using ((select public.pro_paid_until()) >= current_date);
