-- Members can correct why they joined: the toilet card is only for those who have IBD.
-- The new argument is optional, so a page that is still open on the older site keeps working.
drop function public.update_membership(text, text, text, text, boolean, boolean);

create function public.update_membership(p_first text, p_last text, p_address text, p_postcode text, p_kit boolean, p_newsletter boolean, p_reason text default null) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me text := private.my_email();
begin
  update public.members set first_name = trim(p_first), last_name = trim(p_last), address = trim(p_address),
    postcode = upper(trim(p_postcode)), wants_kit = p_kit, newsletter = p_newsletter, reason = coalesce(p_reason, reason)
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

revoke all on function public.update_membership(text, text, text, text, boolean, boolean, text) from public, anon;
grant execute on function public.update_membership(text, text, text, text, boolean, boolean, text) to authenticated;
