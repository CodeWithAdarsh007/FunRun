begin;

create schema funrun_community;
revoke all on schema funrun_community from public, anon, authenticated;

create table funrun_community.definitions (
  code text primary key,
  name text not null,
  description text not null,
  recurrence text not null check (recurrence in ('weekly','weekend','monthly')),
  metric text not null check (metric in ('distance','days','claimed','defended')),
  target integer not null check (target > 0),
  position integer not null unique check (position > 0)
);
insert into funrun_community.definitions values
  ('weekly-10k','Weekly 10K','Run or walk 10 km over the week.','weekly','distance',10000,1),
  ('weekend','Weekend Warrior','Run or walk 5 km over the weekend.','weekend','distance',5000,2),
  ('monthly-50k','Monthly 50K','Run or walk 50 km across the calendar month.','monthly','distance',50000,3),
  ('century','Century Club','Run or walk 100 km across the calendar month.','monthly','distance',100000,4),
  ('consistency','Consistency Club','Save eligible runs or walks on three separate days.','weekly','days',3,5),
  ('ground-hunter','Ground Hunter','Capture three new verified territories this month.','monthly','claimed',3,6),
  ('guardian','Guardian','Successfully defend a territory this month.','monthly','defended',1,7);

create table funrun_community.participations (
  actor uuid not null references public.profiles(id) on delete cascade,
  code text not null references funrun_community.definitions(code),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  joined_at timestamptz not null,
  progress integer not null default 0 check (progress >= 0),
  completed_at timestamptz,
  primary key (actor,code,starts_at),
  check (joined_at >= starts_at and joined_at < ends_at),
  check (completed_at is null or (completed_at >= joined_at and completed_at < ends_at))
);
alter table funrun_community.definitions enable row level security;
alter table funrun_community.participations enable row level security;
revoke all on all tables in schema funrun_community from public, anon, authenticated;

create function funrun_community.period(p_at timestamptz, p_recurrence text)
returns table (starts_at timestamptz, ends_at timestamptz) language sql stable set search_path=pg_catalog as $$
  with utc as (
    select date_trunc('week',p_at at time zone 'UTC') as monday,
      date_trunc('month',p_at at time zone 'UTC') as month_start
  )
  select (case p_recurrence when 'monthly' then month_start
     when 'weekend' then monday+interval '5 days' else monday end) at time zone 'UTC',
    (case p_recurrence when 'monthly' then month_start+interval '1 month'
     else monday+interval '7 days' end) at time zone 'UTC'
  from utc
$$;

create function public.funrun_community_home()
returns jsonb language plpgsql stable security definer set search_path=pg_catalog as $$
declare observed timestamptz := statement_timestamp();
begin
  return jsonb_build_object('serverTime',observed,
    'catalog',coalesce((select jsonb_agg(jsonb_build_object(
      'code',d.code,'name',d.name,'description',d.description,'metric',d.metric,'target',d.target,
      'startsAt',p.starts_at,'endsAt',p.ends_at,'joinable',observed>=p.starts_at and observed<p.ends_at
    ) order by d.position) from funrun_community.definitions d
      cross join lateral funrun_community.period(observed,d.recurrence) p),'[]'::jsonb),
    'joined',coalesce((select jsonb_agg(jsonb_build_object(
      'code',p.code,'startsAt',p.starts_at,'endsAt',p.ends_at,'joinedAt',p.joined_at,
      'progress',p.progress,'completedAt',p.completed_at
    ) order by p.starts_at desc,d.position) from funrun_community.participations p
      join funrun_community.definitions d using(code) where p.actor=auth.uid()),'[]'::jsonb));
end $$;

create function public.funrun_join_community(p_code text,p_starts_at timestamptz)
returns void language plpgsql security definer set search_path=pg_catalog as $$
declare
  caller uuid;
  observed timestamptz;
  period record;
begin
  -- Joining and accepting territory events share the gameplay transaction lock.
  perform funrun_game.lock_writes();
  caller:=funrun_game.actor();
  observed:=clock_timestamp();
  select p.* into period from funrun_community.definitions d
    cross join lateral funrun_community.period(observed,d.recurrence) p where d.code=p_code;
  if not found or p_starts_at is distinct from period.starts_at or observed<period.starts_at or observed>=period.ends_at then
    raise invalid_parameter_value using message='This challenge period is not open.';
  end if;
  insert into funrun_community.participations(actor,code,starts_at,ends_at,joined_at)
    values(caller,p_code,period.starts_at,period.ends_at,observed)
    on conflict(actor,code,starts_at) do nothing;
end $$;

create function funrun_community.record_territory_event()
returns trigger language plpgsql security definer set search_path=pg_catalog as $$
begin
  update funrun_community.participations p
  set progress=p.progress+1,
      completed_at=case when p.progress+1=d.target then new.created_at end
  from funrun_community.definitions d
  where p.code=d.code and d.metric=new.kind and p.actor=new.actor and p.completed_at is null
    and new.created_at>=p.joined_at and new.created_at<p.ends_at;
  return new;
end $$;
create trigger community_verified_territory_event after insert on funrun_game.events
  for each row when (new.kind in ('claimed','defended') and new.actor is not null)
  execute function funrun_community.record_territory_event();

revoke all on all functions in schema funrun_community from public, anon, authenticated;
revoke all on function public.funrun_community_home(),public.funrun_join_community(text,timestamptz)
  from public, anon, authenticated;
grant execute on function public.funrun_community_home() to anon, authenticated;
grant execute on function public.funrun_join_community(text,timestamptz) to authenticated;
notify pgrst,'reload schema';
commit;
