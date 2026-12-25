-- Doctors who check our medical text. A founder invites them; they give their name, GMC number and photo;
-- then they approve a text or ask for changes. Only founders see the profiles and settle the requests.
alter table public.staff drop constraint staff_access_check;
alter table public.staff add constraint staff_access_check check (access <@ array['chat', 'feedback', 'messages', 'members', 'professionals', 'materials', 'newsletter', 'numbers', 'review']);

create table public.reviewers (
  email text primary key references public.staff (email) on delete cascade on update cascade,
  full_name text not null check (char_length(full_name) between 3 and 120),
  gmc text not null check (gmc ~ '^[0-9]{7}$'),
  job text not null check (char_length(job) between 2 and 120),
  workplace text not null check (char_length(workplace) between 2 and 160),
  interests text not null check (char_length(interests) between 1 and 1000),
  photo text not null check (photo ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$' and char_length(photo) <= 400000),
  consent_version text not null check (char_length(consent_version) between 1 and 40),
  -- when a founder looked the number up on the GMC register
  checked_on date,
  created_at timestamptz not null default now()
);

-- The name and number are copied, so that the record stays true when somebody leaves or changes their profile.
create table public.page_reviews (
  id uuid primary key default gen_random_uuid(),
  page text not null check (page ~ '^[a-z0-9/-]{1,160}$'),
  title text not null check (char_length(title) between 1 and 200),
  version text not null check (version ~ '^[0-9a-f]{16}$'),
  verdict text not null check (verdict in ('approved', 'changes')),
  comment text not null default '' check (char_length(comment) <= 6000),
  links text[] not null default '{}' check (cardinality(links) <= 20 and char_length(array_to_string(links, ' ')) <= 6000),
  wording_only boolean not null default false,
  email text not null,
  reviewer text not null,
  gmc text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now(),
  check (verdict = 'approved' or (comment <> '' and (wording_only or cardinality(links) > 0)))
);
create index page_reviews_page_idx on public.page_reviews (page, created_at desc);

alter table public.reviewers enable row level security;
alter table public.page_reviews enable row level security;
revoke all on public.reviewers, public.page_reviews from anon, authenticated;
grant select on public.reviewers to authenticated;
-- not the address: doctors see each other's reviews, not each other's email
grant select (id, page, title, version, verdict, comment, links, wording_only, reviewer, gmc, handled, created_at), update (handled) on public.page_reviews to authenticated;
create policy "founders see the reviewers" on public.reviewers for select to authenticated using ((select public.staff_can('team')));
create policy "reviewers see all reviews" on public.page_reviews for select to authenticated using ((select public.staff_can('review')));
create policy "founders settle requests" on public.page_reviews for update to authenticated using ((select public.staff_can('team'))) with check ((select public.staff_can('team')));

-- the library is part of what they check
create policy "reviewers read the library" on public.pro_pages for select to authenticated using ((select public.staff_can('review')));

create function public.my_reviewer() returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(r) - 'consent_version' from public.reviewers r where r.email = private.my_email() and public.staff_can('review')
$$;

create function public.save_reviewer(p_name text, p_gmc text, p_job text, p_workplace text, p_interests text, p_photo text, p_consent_version text) returns text
language plpgsql security definer set search_path = '' as $$
declare me text := private.my_email();
begin
  if not public.staff_can('review') then return 'closed'; end if;
  insert into public.reviewers as r (email, full_name, gmc, job, workplace, interests, photo, consent_version)
  values (me, trim(p_name), trim(p_gmc), trim(p_job), trim(p_workplace), trim(p_interests),
    coalesce(p_photo, (select photo from public.reviewers where email = me)), p_consent_version)
  on conflict (email) do update set full_name = excluded.full_name, gmc = excluded.gmc, job = excluded.job, workplace = excluded.workplace,
    interests = excluded.interests, photo = excluded.photo, consent_version = excluded.consent_version,
    -- another name or number has to be looked up again
    checked_on = case when r.gmc = excluded.gmc and r.full_name = excluded.full_name then r.checked_on end;
  update public.staff set name = left(trim(p_name), 80) where email = me and not founder;
  return 'ok';
end $$;

create function public.check_reviewer(p_email text, p_gmc text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not public.staff_can('team') then return false; end if;
  -- only the number the founder was looking at
  update public.reviewers set checked_on = current_date where email = lower(p_email) and gmc = p_gmc;
  return found;
end $$;

create function public.save_review(p_page text, p_title text, p_version text, p_verdict text, p_comment text, p_links text[], p_wording boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare r public.reviewers;
begin
  if not public.staff_can('review') then return 'closed'; end if;
  select * into r from public.reviewers where email = private.my_email();
  if not found then return 'profile'; end if;
  insert into public.page_reviews (page, title, version, verdict, comment, links, wording_only, email, reviewer, gmc)
  values (p_page, p_title, p_version, p_verdict, trim(p_comment), p_links, p_wording, r.email, r.full_name, r.gmc);
  return 'ok';
end $$;

revoke all on function public.my_reviewer(), public.save_reviewer(text, text, text, text, text, text, text), public.check_reviewer(text, text),
  public.save_review(text, text, text, text, text, text[], boolean) from public, anon;
grant execute on function public.my_reviewer(), public.save_reviewer(text, text, text, text, text, text, text), public.check_reviewer(text, text),
  public.save_review(text, text, text, text, text, text[], boolean) to authenticated;
