-- True once a founder has looked the doctor's number up: only then does an approval change the site.
-- It stays with the review when the doctor leaves or changes their details.
alter table public.page_reviews add column trusted boolean not null default false;
update public.page_reviews p set trusted = true from public.reviewers r where r.email = p.email and r.gmc = p.gmc and r.full_name = p.reviewer and r.checked_on is not null;
grant select (trusted) on public.page_reviews to authenticated;

create or replace function public.check_reviewer(p_email text, p_gmc text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_name text;
begin
  if not public.staff_can('team') then return false; end if;
  -- only the number the founder was looking at
  update public.reviewers set checked_on = current_date where email = lower(p_email) and gmc = p_gmc returning full_name into v_name;
  if v_name is null then return false; end if;
  update public.page_reviews set trusted = true where email = lower(p_email) and gmc = p_gmc and reviewer = v_name;
  return true;
end $$;

create or replace function public.save_review(p_page text, p_title text, p_version text, p_verdict text, p_comment text, p_links text[], p_wording boolean) returns text
language plpgsql security definer set search_path = '' as $$
declare r public.reviewers;
begin
  if not public.staff_can('review') then return 'closed'; end if;
  select * into r from public.reviewers where email = private.my_email();
  if not found then return 'profile'; end if;
  insert into public.page_reviews (page, title, version, verdict, comment, links, wording_only, email, reviewer, gmc, trusted)
  values (p_page, p_title, p_version, p_verdict, trim(p_comment), p_links, p_wording, r.email, r.full_name, r.gmc, r.checked_on is not null);
  return 'ok';
end $$;

-- For the public site: which version of which text may lose its draft note. Nothing about who approved it.
-- Not while anybody's request is open, and not when a request came after the approval.
create function public.approved_texts() returns table (page text, version text)
language sql stable security definer set search_path = '' as $$
  select distinct a.page, a.version from public.page_reviews a
  where a.verdict = 'approved' and a.trusted
    and not exists (select 1 from public.page_reviews c where c.page = a.page and c.verdict = 'changes' and (not c.handled or c.created_at >= a.created_at))
$$;
revoke all on function public.approved_texts() from public;
grant execute on function public.approved_texts() to anon, authenticated;
