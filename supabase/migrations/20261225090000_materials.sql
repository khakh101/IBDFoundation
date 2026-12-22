-- Packs, lanyards, pins and booklets that professional members order for their patients.
create table public.material_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) between 3 and 254),
  first_name text not null check (char_length(first_name) between 1 and 80),
  last_name text not null check (char_length(last_name) between 1 and 80),
  organisation text not null check (char_length(organisation) between 1 and 160),
  phone text not null check (char_length(phone) between 6 and 30),
  address text not null check (char_length(address) between 1 and 400),
  postcode text not null check (char_length(postcode) between 1 and 12),
  distributor text not null check (char_length(distributor) between 1 and 200),
  packs int not null check (packs between 0 and 500),
  lanyards int not null check (lanyards between 0 and 500),
  pins int not null check (pins between 0 and 500),
  booklets int not null check (booklets between 0 and 500),
  -- how much of the cost they offer to cover, in percent; nothing is charged
  contribution int not null default 0 check (contribution in (0, 25, 50, 75, 100)),
  status text not null default 'new' check (status in ('new', 'confirmed', 'sent')),
  created_at timestamptz not null default now(),
  check (packs + lanyards + pins + booklets > 0)
);
create index material_requests_created_idx on public.material_requests (created_at desc);
create index material_requests_email_idx on public.material_requests (email);

alter table public.material_requests enable row level security;
revoke all on public.material_requests from anon, authenticated;

create function public.request_materials(
  p_first text, p_last text, p_organisation text, p_phone text, p_address text, p_postcode text, p_distributor text,
  p_packs int, p_lanyards int, p_pins int, p_booklets int, p_contribution int
) returns text
language plpgsql security definer set search_path = '' as $$
declare me text := private.my_email();
begin
  if me is null or coalesce(public.pro_paid_until() < current_date, true) then return 'closed'; end if;
  if (select count(*) from public.material_requests where email = me and created_at > now() - interval '1 day') >= 5 then return 'limited'; end if;
  insert into public.material_requests (email, first_name, last_name, organisation, phone, address, postcode, distributor, packs, lanyards, pins, booklets, contribution)
  values (me, trim(p_first), trim(p_last), trim(p_organisation), trim(p_phone), trim(p_address), upper(trim(p_postcode)), trim(p_distributor), p_packs, p_lanyards, p_pins, p_booklets, p_contribution);
  return 'ok';
end $$;

create function public.my_material_requests() returns setof public.material_requests
language sql stable security definer set search_path = '' as $$
  select * from public.material_requests where email = private.my_email() order by created_at desc limit 20
$$;

revoke all on function public.my_material_requests(), public.request_materials(text, text, text, text, text, text, text, int, int, int, int, int) from public, anon;
grant execute on function public.my_material_requests(), public.request_materials(text, text, text, text, text, text, text, int, int, int, int, int) to authenticated;

grant select, update (status) on public.material_requests to authenticated;
create policy "admins read requests" on public.material_requests for select to authenticated using ((select public.staff_role()) = 'admin');
create policy "admins move requests on" on public.material_requests for update to authenticated
  using ((select public.staff_role()) = 'admin') with check ((select public.staff_role()) = 'admin');
