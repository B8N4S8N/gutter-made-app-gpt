create schema gm_private;
create table public.gm_profiles(id uuid primary key references auth.users, full_name text, role text not null check(role in ('owner','contractor','homeowner')), zip text check(zip ~ '^[0-9]{5}$'), approved boolean default false not null);
create unique index gm_one_owner on public.gm_profiles(role) where role='owner';
alter table public.gm_profiles enable row level security;
revoke all on public.gm_profiles from public,anon,authenticated;
grant select,update(zip) on public.gm_profiles to authenticated;
create function gm_private.signup() returns trigger language plpgsql security definer set search_path='' as $$
begin
insert into public.gm_profiles(id,full_name,role) values(new.id,left(new.raw_user_meta_data->>'full_name',80),case when new.raw_user_meta_data->>'requested_role'='contractor' then 'contractor' else 'homeowner' end);
return new;
end $$;
revoke all on function gm_private.signup() from public;
create trigger gm_signup after insert on auth.users for each row execute function gm_private.signup();
create function gm_private.owner_access() returns boolean language sql stable security definer set search_path='' as $$ select exists(select from public.gm_profiles where id=auth.uid() and role='owner') $$;
grant usage on schema gm_private to authenticated;
create policy gm_self on public.gm_profiles for select to authenticated using(id=(select auth.uid()) or (select gm_private.owner_access()));
create policy gm_area on public.gm_profiles for update to authenticated using(id=auth.uid() and role='contractor') with check(id=auth.uid() and role='contractor');
create table public.gm_requests(id uuid primary key default gen_random_uuid(),customer uuid default auth.uid() references public.gm_profiles not null,zip text not null check(zip ~ '^[0-9]{5}$'),stories integer not null check(stories in (1,2)),created_at timestamptz default now(),unique(customer,zip,stories));
alter table public.gm_requests enable row level security;
revoke all on public.gm_requests from public,anon,authenticated;
grant select,insert(zip,stories) on public.gm_requests to authenticated;
create policy gm_request_read on public.gm_requests for select to authenticated using(customer=auth.uid() or (select gm_private.owner_access()));
create policy gm_request_add on public.gm_requests for insert to authenticated with check(customer=auth.uid() and exists(select from public.gm_profiles where id=auth.uid() and role='homeowner'));
create table gm_private.owner_invite(email text primary key);
revoke all on gm_private.owner_invite from public,anon,authenticated;
create function gm_private.confirm_owner() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.email_confirmed_at is not null and new.is_anonymous is false then
 delete from gm_private.owner_invite where email=lower(new.email);
 if found then
 update public.gm_profiles set role='owner' where id=new.id;
 if not found then raise exception 'Missing profile'; end if;
 end if;
 end if;
 return new;
end $$;
revoke all on function gm_private.confirm_owner() from public,anon,authenticated;
create trigger gm_verified_owner after insert or update of email_confirmed_at on auth.users for each row execute function gm_private.confirm_owner();
