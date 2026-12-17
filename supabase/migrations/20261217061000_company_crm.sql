create table public.gm_companies(
 id uuid primary key default gen_random_uuid(),
 principal uuid unique not null references public.gm_profiles(id),
 name text not null check(length(trim(name)) between 1 and 100),
 plan text not null default 'Free' check(plan in ('Free','Hustler','Pro','GutterGod')),
 state text check(state ~ '^[A-Z]{2}$'),
 registry text check(length(registry)<=30),
 ccb text check(ccb ~ '^[0-9]{1,12}$')
);
create table public.gm_contacts(
 id uuid primary key default gen_random_uuid(),
 company uuid not null references public.gm_companies,
 name text not null check(length(trim(name)) between 1 and 100),
 email text check(length(email)<=254),
 phone text check(length(phone)<=25),
 address text check(length(address)<=240),
 next_service date,
 created_at timestamptz default now(),
 unique(company,id)
);
create table public.gm_documents(
 id uuid primary key default gen_random_uuid(),
 company uuid not null,
 contact uuid not null,
 kind text not null check(kind in ('Estimate','Invoice')),
 cents int not null check(cents between 100 and 99999999),
 created_at timestamptz default now(),
 foreign key(company,contact) references public.gm_contacts(company,id)
);
alter table public.gm_companies enable row level security;
alter table public.gm_contacts enable row level security;
alter table public.gm_documents enable row level security;
revoke all on public.gm_companies,public.gm_contacts,public.gm_documents from public,anon,authenticated;
grant select,update(name,state,registry,ccb) on public.gm_companies to authenticated;
grant select,insert(company,name,email,phone,address,next_service),update(name,email,phone,address,next_service) on public.gm_contacts to authenticated;
grant select,insert(company,contact,kind,cents),update(kind) on public.gm_documents to authenticated;
create policy company_read on public.gm_companies for select to authenticated using(principal=auth.uid() or gm_private.owner_access());
create policy company_edit on public.gm_companies for update to authenticated using(principal=auth.uid());
create policy my_contacts on public.gm_contacts for all to authenticated using(exists(select from public.gm_companies where id=company and principal=auth.uid()));
create policy my_docs on public.gm_documents for all to authenticated using(exists(select from public.gm_companies where id=company and principal=auth.uid()));
create function gm_private.new_company() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.gm_companies(principal,name) values(new.id,coalesce(nullif(trim(new.business),''),nullif(trim(new.full_name),''),'My company'));
 return new;
end $$;
revoke all on function gm_private.new_company() from public,anon,authenticated;
create trigger gm_company after insert on public.gm_profiles for each row when (new.role='contractor') execute function gm_private.new_company();
insert into public.gm_companies(principal,name) select id,coalesce(nullif(trim(business),''),nullif(trim(full_name),''),'My company') from public.gm_profiles where role='contractor';
create index gm_docs_company on public.gm_documents(company,contact);
create function gm_private.recheck_company() returns trigger language plpgsql security definer set search_path='' as $$
begin
 update public.gm_profiles set approved=false,business=new.name where id=new.principal and role='contractor';
 return new;
end $$;
revoke all on function gm_private.recheck_company() from public,anon,authenticated;
create trigger gm_recheck after update on public.gm_companies for each row when(old.* is distinct from new.*) execute function gm_private.recheck_company();
