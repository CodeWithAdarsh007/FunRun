begin;

create schema funrun_account;
revoke all on schema funrun_account from public, anon, authenticated;
create table funrun_account.deletions (
  id uuid primary key default gen_random_uuid(),
  actor uuid unique,
  completed_at timestamptz,
  check ((actor is null) = (completed_at is not null))
);
create table funrun_account.receipts (
  digest text primary key check (digest ~ '^[0-9a-f]{64}$'),
  job uuid not null references funrun_account.deletions(id) on delete cascade
);
create table funrun_account.intents (
  digest text primary key check (digest ~ '^[0-9a-f]{64}$'),
  actor uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz not null default now() + interval '15 minutes'
);
alter table funrun_account.deletions enable row level security;
alter table funrun_account.receipts enable row level security;
alter table funrun_account.intents enable row level security;

-- An account's writes to these entry points take the same lock as deletion.
-- This includes an avatar upload that started before the deletion request.
create function funrun_account.may_create(p_actor uuid)
returns boolean language plpgsql security definer set search_path=pg_catalog as $$
begin
  if p_actor is null then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended('funrun-delete:'||p_actor::text,0));
  return exists(select 1 from auth.users where id=p_actor)
    and not exists(select 1 from funrun_account.deletions where actor=p_actor);
end $$;

create policy "FunRun active profile creation" on public.profiles as restrictive
for insert to authenticated with check (funrun_account.may_create(id));
create policy "FunRun active avatar upload" on storage.objects as restrictive
for insert to authenticated with check (
  bucket_id <> 'funrun-avatars' or funrun_account.may_create((select auth.uid()))
);
create policy "FunRun avatar viewer has a profile" on storage.objects as restrictive
for select to authenticated using (bucket_id <> 'funrun-avatars' or exists(
  select 1 from public.profiles where id=(select auth.uid())
));
revoke all on function funrun_account.may_create(uuid) from public,anon;
grant execute on function funrun_account.may_create(uuid) to authenticated;

-- Release occupied geometry while preserving other athletes' historical
-- results. Released territory identifiers carry no owner, name or geometry.
alter table funrun_game.events
  alter column territory drop not null,
  drop constraint events_territory_fkey,
  add constraint events_territory_fkey foreign key(territory)
    references funrun_game.territories(id) on delete set null,
  add column released_territory uuid;

create function public.funrun_prepare_deletion(p_actor uuid,p_digest text)
returns void language sql security definer set search_path=pg_catalog as $$
  delete from funrun_account.intents where expires_at < now();
  insert into funrun_account.intents(actor,digest) values(p_actor,p_digest);
$$;

create function public.funrun_cancel_deletion_intent(p_digest text)
returns boolean language plpgsql security definer set search_path=pg_catalog as $$
begin
  delete from funrun_account.intents where digest=p_digest;
  return found;
end $$;

create function public.funrun_begin_deletion(p_actor uuid,p_digest text)
returns void language plpgsql security definer set search_path=pg_catalog as $$
declare deletion_id uuid;
begin
  if p_actor is null or p_digest is null or p_digest !~ '^[0-9a-f]{64}$' then
    raise invalid_parameter_value;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('funrun-delete:'||p_actor::text,0));
  if exists(select 1 from funrun_account.receipts r join funrun_account.deletions d on d.id=r.job
    where r.digest=p_digest and d.actor=p_actor) then return; end if;
  delete from funrun_account.intents where digest=p_digest and actor=p_actor and expires_at > clock_timestamp();
  if not found then raise invalid_parameter_value; end if;
  select id into deletion_id from funrun_account.deletions where actor=p_actor;
  if not found then
    if not exists(select 1 from auth.users where id=p_actor) then
      raise insufficient_privilege;
    end if;
    perform funrun_game.lock_writes();
    insert into funrun_account.deletions(actor) values(p_actor) returning id into deletion_id;

    update funrun_game.events set activity_id=null where actor=p_actor;
    update funrun_game.events e set released_territory=e.territory
    from funrun_game.territories t where e.territory=t.id and t.owner=p_actor;

    -- Foreign keys cancel live challenges, release owned areas and remove the
    -- athlete's receipts, friendships, blocks, rate counters and shares.
    delete from public.profiles where id=p_actor;
  end if;

  insert into funrun_account.receipts(digest,job) values(p_digest,deletion_id)
  on conflict(digest) do nothing;
  if not exists(select 1 from funrun_account.receipts where digest=p_digest and job=deletion_id) then
    raise invalid_parameter_value;
  end if;
end $$;

create function public.funrun_deletion_job(p_digest text)
returns jsonb language sql stable security definer set search_path=pg_catalog as $$
  select coalesce((select jsonb_build_object('actor',d.actor,'state',case when d.completed_at is null then 'pending' else 'complete' end)
  from funrun_account.receipts r join funrun_account.deletions d on d.id=r.job
  where r.digest=p_digest),(select jsonb_build_object('state','unstarted')
  from funrun_account.intents where digest=p_digest and expires_at > now()))
$$;

create function public.funrun_finish_deletion(p_digest text,p_actor uuid)
returns void language plpgsql security definer set search_path=pg_catalog as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('funrun-delete:'||p_actor::text,0));
  if exists(select 1 from auth.users where id=p_actor) or exists(
    select 1 from storage.objects where bucket_id='funrun-avatars'
    and split_part(name,'/',1)=p_actor::text
  ) then raise check_violation; end if;
  update funrun_account.deletions d set actor=null,completed_at=clock_timestamp()
  from funrun_account.receipts r where r.digest=p_digest and d.id=r.job and d.actor=p_actor;
  if not found and not exists(
    select 1 from funrun_account.receipts r join funrun_account.deletions d on d.id=r.job
    where r.digest=p_digest and d.completed_at is not null
  ) then raise insufficient_privilege; end if;
end $$;

revoke all on function public.funrun_prepare_deletion(uuid,text), public.funrun_cancel_deletion_intent(text),
  public.funrun_begin_deletion(uuid,text),
  public.funrun_deletion_job(text), public.funrun_finish_deletion(text,uuid)
  from public,anon,authenticated;
grant execute on function public.funrun_prepare_deletion(uuid,text), public.funrun_cancel_deletion_intent(text),
  public.funrun_begin_deletion(uuid,text),
  public.funrun_deletion_job(text), public.funrun_finish_deletion(text,uuid) to service_role;


create or replace function public.funrun_avatar_path(p_athlete uuid)
returns text language sql stable security definer set search_path=pg_catalog as $$
  select p.avatar_path from public.profiles p
  where p.id=p_athlete and exists(select 1 from public.profiles viewer where viewer.id=auth.uid()) and (
    p.id=auth.uid() or (
      (p.discoverable or exists(
        select 1 from funrun_social.connections c
        where c.low_id=least(p.id,auth.uid()) and c.high_id=greatest(p.id,auth.uid())
        and c.accepted_at is not null))
      and not exists(select 1 from funrun_social.blocks b
        where (b.actor=p.id and b.target=auth.uid()) or (b.target=p.id and b.actor=auth.uid()))
    )
  )
$$;

create or replace function public.funrun_game_home()
returns jsonb language plpgsql security definer
set search_path = pg_catalog, extensions
as $$
declare
  caller uuid := funrun_game.actor();
  ranking jsonb;
begin
  perform funrun_game.reconcile();
  with areas as (
    select owner, count(*) as count, sum(st_area(shape::geography)) as area
    from funrun_game.territories group by owner
  ), ranked as (
    select p.id, p.display_name as name, a.count, a.area,
      row_number() over (order by a.area desc, p.id) as position
    from areas a join public.profiles p on p.id=a.owner
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'name',name,'count',count,'areaM2',area,'rank',position,'mine',id=caller,
    'avatarAthlete',case when public.funrun_avatar_path(id) is not null then id end
  ) order by position),'[]'::jsonb) into ranking
  from ranked where position<=20 or id=caller;

  return jsonb_build_object(
    'leaderboard',ranking,
    'territories',coalesce((select jsonb_agg(item) from (
      select funrun_game.territory_view(t,caller,false) as item
      from funrun_game.territories t where t.owner=caller order by t.id limit 50
    ) picked),'[]'::jsonb),
    'challenges',coalesce((select jsonb_agg(item) from (
      select funrun_game.territory_view(t,caller,false) as item
      from funrun_game.challenges c join funrun_game.territories t on t.id=c.territory
      where c.state in ('attempt','contested') and (c.attacker=caller or c.defender=caller)
      order by c.deadline limit 50
    ) picked),'[]'::jsonb),
    'events',coalesce((select jsonb_agg(item order by event_id desc) from (
      select e.id as event_id,jsonb_build_object('id',e.id,'kind',e.kind,'name',coalesce(t.name,'Released territory'),
        'at',e.created_at,'incoming',e.recipient=caller) as item
      from funrun_game.events e left join funrun_game.territories t on t.id=e.territory
      where e.actor=caller or e.recipient=caller order by e.id desc limit 20
    ) picked),'[]'::jsonb),
    'stats',jsonb_build_object(
      'count',(select count(*) from funrun_game.territories where owner=caller),
      'areaM2',coalesce((select sum(st_area(shape::geography)) from funrun_game.territories where owner=caller),0),
      'attacks',(select count(*) from funrun_game.events where actor=caller and kind='contested'),
      'defenses',(select count(*) from funrun_game.events where actor=caller and kind='defended')
    )
  );
end $$;

create or replace function public.funrun_social_home()
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare caller uuid:=funrun_game.actor();
begin
  return jsonb_build_object(
    'profile',(select jsonb_build_object('id',id,'name',display_name,'username',username,'bio',bio,
      'discoverable',discoverable,'requests',friend_requests) from public.profiles where id=caller),
    'friends',coalesce((select jsonb_agg(item order by started desc) from (
      select jsonb_build_object('id',p.id,'name',p.display_name,'username',p.username,'bio',p.bio,
        'state',case when c.accepted_at is not null then 'accepted' when c.sender=caller then 'outgoing' else 'incoming' end,
        'requestedAt',c.created_at,'acceptedAt',c.accepted_at,'requestedByMe',c.sender=caller) item,c.created_at started
      from funrun_social.connections c join public.profiles p on p.id=case when c.low_id=caller then c.high_id else c.low_id end
      where caller in(c.low_id,c.high_id)
    ) rows),'[]'::jsonb),
    'blocked',coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.display_name))
      from funrun_social.blocks b join public.profiles p on p.id=b.target where b.actor=caller),'[]'::jsonb),
    'feed',coalesce((select jsonb_agg(item order by shared desc) from (
      select jsonb_build_object('id',s.activity_id,'actor',p.id,'name',p.display_name,'title',s.title,'mode',s.mode,
        'distance',s.distance_m,'moving',s.moving_s,'at',s.shared_at) item,s.shared_at shared
      from funrun_social.connections c
      join funrun_social.shares s on s.actor=case when c.low_id=caller then c.high_id else c.low_id end
      join public.profiles p on p.id=s.actor
      where caller in(c.low_id,c.high_id) and c.accepted_at is not null
      order by s.shared_at desc limit 25
    ) items),'[]'::jsonb),
    'sharedIds',coalesce((select jsonb_agg(activity_id) from funrun_social.shares where actor=caller),'[]'::jsonb),
    'competitive',jsonb_build_object(
      'claims',(select count(distinct coalesce(territory,released_territory)) from funrun_game.events where actor=caller and kind='claimed'),
      'first',(select min(created_at) from funrun_game.events where actor=caller and kind='claimed'),
      'fifth',(select min(created_at) from funrun_game.events where actor=caller and kind='claimed'
        group by coalesce(territory,released_territory) order by min(created_at) offset 4 limit 1),
      'guardian',(select min(created_at) from funrun_game.events where actor=caller and kind='defended'),
      'conqueror',(select min(created_at) from funrun_game.events where actor=caller and kind='transferred'),
      'largest',(select max((result->'territory'->>'areaM2')::float8) from funrun_game.submissions where actor=caller and result->>'status'='claimed')
    )
  );
end $$;

notify pgrst,'reload schema';
commit;
