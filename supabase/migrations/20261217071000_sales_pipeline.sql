create table public.gm_deals(
 id uuid primary key default gen_random_uuid(),
 company uuid not null,
 contact uuid not null,
 stage text default 'Lead' not null check(stage in ('Lead','Quoted','Scheduled','Complete','Lost')),
 cents integer not null check(cents between 0 and 99999999),
 follow_up date,
 notes text check(length(notes)<=1200),
 created_at timestamptz default now(),
 foreign key(company,contact) references public.gm_contacts(company,id)
);
create index gm_deals_lookup on public.gm_deals(company,contact);
alter table public.gm_deals enable row level security;
revoke all on public.gm_deals from public,anon,authenticated;
grant select,insert(company,contact,stage,cents,follow_up,notes),update(stage,cents,follow_up,notes) on public.gm_deals to authenticated;
create policy gm_sales on public.gm_deals for all to authenticated using(exists(select from public.gm_companies c where c.id=gm_deals.company and c.principal=(select auth.uid())));
alter table public.gm_documents add column offline_method text check(offline_method in ('Cash','Check') and kind='Invoice'), add column recorded_at timestamptz;
create function gm_private.stamp_receipt() returns trigger language plpgsql set search_path='' as $$
begin
 if new.offline_method is distinct from old.offline_method then
  new.recorded_at=case when new.offline_method is null then null else now() end;
 end if;
 return new;
end $$;
revoke all on function gm_private.stamp_receipt() from public,anon,authenticated;
create trigger gm_receipt before update of offline_method on public.gm_documents for each row execute function gm_private.stamp_receipt();
grant update(offline_method) on public.gm_documents to authenticated;
