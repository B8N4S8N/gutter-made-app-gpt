-- Roll out only in a test project until completion and payouts are ready.
create table gm_private.dispatch_switch (
  enabled boolean primary key check (enabled)
);
revoke all on gm_private.dispatch_switch from public, anon, authenticated;

alter table public.gm_requests
  add column assigned_to uuid references public.gm_profiles,
  add column assigned_name text,
  add column accepted_at timestamptz,
  add column due_at timestamptz,
  add column contractor_cents integer,
  add constraint gm_assignment_complete check (
    num_nonnulls(assigned_to, assigned_name, accepted_at, due_at, contractor_cents) = 0 or
    (num_nonnulls(assigned_to, assigned_name, accepted_at, due_at, contractor_cents) = 5
      and paid_at is not null and due_at = accepted_at + interval '48 hours'
      and contractor_cents > 0)
  );
create index gm_open_paid on public.gm_requests(paid_at)
  where paid_at is not null and assigned_to is null;
create index gm_claim_history on public.gm_requests(assigned_to,accepted_at);

-- Same spherical distance and height rules as gm_covered. No direct client access.
create function gm_private.matches_job(p public.gm_profiles, r public.gm_requests)
returns boolean language sql stable set search_path='' as $$
  select p.role='contractor' and p.approved and p.available
    and r.address is not null and r.paid_at is not null and r.assigned_to is null
    and p.heights>=r.stories and
    sin(radians(p.lat-r.lat)/2)^2+cos(radians(p.lat))*cos(radians(r.lat))*
    sin(radians(p.lng-r.lng)/2)^2 <= sin(p.miles/7918.0)^2
$$;
revoke all on function gm_private.matches_job from public,anon,authenticated;

-- Free plan only. Calendar boundaries use UTC until subscription cycles exist.
create function gm_private.room_for_job(person uuid, at_time timestamptz)
returns boolean language sql stable set search_path='' as $$
  select count(*) < 10 and count(*) filter (
    where accepted_at >= date_trunc('day',at_time,'UTC')) = 0
  from public.gm_requests where assigned_to=person
    and accepted_at >= date_trunc('month',at_time,'UTC')
$$;
revoke all on function gm_private.room_for_job from public,anon,authenticated;

create function public.gm_dispatch()
returns table(job_id uuid, area text, height int, street text,
              payable int, deadline timestamptz)
language sql stable security definer set search_path='' as $$
  select r.id,r.zip,r.stories,
    case when r.assigned_to=p.id then r.address end,
    coalesce(r.contractor_cents,case r.stories when 1 then 9950 else 12450 end),r.due_at
  from public.gm_profiles p join public.gm_requests r on
    r.assigned_to=p.id or
    (exists(select from gm_private.dispatch_switch)
     and gm_private.room_for_job(auth.uid(),now())
     and gm_private.matches_job(p,r))
  where p.id=auth.uid() and p.role='contractor' and p.approved
    and exists(select from auth.users u where u.id=p.id and u.email_confirmed_at is not null)
  order by r.due_at nulls last,r.paid_at,r.id limit 100
$$;

create function public.gm_claim(job uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  actor public.gm_profiles;
  target public.gm_requests;
  stamp timestamptz;
begin
  -- Serialize different claims by the same contractor before checking usage.
  select * into actor from public.gm_profiles where id=auth.uid()
    and role='contractor' and approved for update;
  if not found or not exists(select from auth.users u where u.id=actor.id
     and u.email_confirmed_at is not null) then return false; end if;
  select * into target from public.gm_requests where id=job for update;
  if not found then return false; end if;
  if target.assigned_to=actor.id then return true; end if;
  stamp:=clock_timestamp();
  if not exists(select from gm_private.dispatch_switch)
    or gm_private.matches_job(actor,target) is not true
    or not gm_private.room_for_job(actor.id,stamp) then return false; end if;
  update public.gm_requests set assigned_to=actor.id,
    assigned_name=coalesce(nullif(trim(actor.full_name),''),'Your technician'),
    accepted_at=stamp,due_at=stamp+interval '48 hours',
    contractor_cents=case target.stories when 1 then 9950 else 12450 end
  where id=job and assigned_to is null and paid_at is not null;
  return found;
end $$;
revoke all on function public.gm_dispatch(),public.gm_claim(uuid) from public,anon;
grant execute on function public.gm_dispatch(),public.gm_claim(uuid) to authenticated;

