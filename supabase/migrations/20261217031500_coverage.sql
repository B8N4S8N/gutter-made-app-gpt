alter table public.gm_profiles
 add column lat double precision check(lat between -85 and 85),
 add column lng double precision check(lng between -180 and 180),
 add column miles int check(miles between 5 and 100),
 add column heights int check(heights in (1,2)),
 add column available boolean not null default false,
 add column phone text check(length(phone) between 10 and 25),
 add column business text check(length(business)<=100);
grant update(lat,lng,miles,heights,available,phone,business) on public.gm_profiles to authenticated;
alter table public.gm_requests
 add column address text check(length(address) between 6 and 200),
 add column lat double precision check(lat between -85 and 85),
 add column lng double precision check(lng between -180 and 180),
 add column paid_at timestamptz,
 add column stripe_session text unique;
grant insert(address,lat,lng) on public.gm_requests to authenticated;
grant select,update on public.gm_requests to service_role;
create function public.gm_review(person uuid, decision boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 if not gm_private.owner_access() then raise exception 'Owner only'; end if;
 update public.gm_profiles set approved=decision where id=person and role='contractor' and (not decision or (lat is not null and lng is not null and phone is not null and miles is not null and heights is not null));
 if not found then raise exception 'Application incomplete'; end if;
end $$;
create function public.gm_covered() returns setof uuid language sql stable security definer set search_path='' as $$
 select r.id from public.gm_requests r where (r.customer=auth.uid() or gm_private.owner_access())
 and r.address is not null and r.lat is not null and r.lng is not null and exists(
 select from public.gm_profiles p where p.role='contractor' and p.approved and p.available and p.heights>=r.stories and p.lat is not null and p.lng is not null
 and sin(radians(p.lat-r.lat)/2)^2+cos(radians(p.lat))*cos(radians(r.lat))*sin(radians(p.lng-r.lng)/2)^2 <= sin(p.miles/7918.0)^2);
$$;
revoke all on function public.gm_review(uuid,boolean),public.gm_covered() from public,anon;
grant execute on function public.gm_review(uuid,boolean),public.gm_covered() to authenticated;
grant delete on public.gm_requests to authenticated;
create policy gm_remove on public.gm_requests for delete to authenticated using(customer=auth.uid() and paid_at is null and stripe_session is null);
