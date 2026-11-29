begin;
set local search_path = pg_catalog, extensions;

alter table funrun_game.submissions add column evidence_hash bytea not null;
create unique index gameplay_evidence_once on funrun_game.submissions (actor, evidence_hash);
create index gameplay_challenge_result on funrun_game.submissions (actor,challenge,received_at desc)
  where challenge is not null;

create function funrun_game.actor()
returns uuid language plpgsql stable
set search_path = pg_catalog
as $$
declare
  caller uuid := auth.uid();
begin
  if caller is null or not exists (select 1 from public.profiles where id = caller) then
    raise insufficient_privilege using message = 'A signed-in profile is required';
  end if;
  return caller;
end $$;

-- All writers take the same transaction lock. This also serializes spatial
-- subtraction against concurrent inserts, including territories with no rows yet.
create function funrun_game.lock_writes()
returns void language sql set search_path = pg_catalog
as $$ select pg_advisory_xact_lock(19029421, 1) $$;

create function funrun_game.reconcile()
returns void language plpgsql
set search_path = pg_catalog, extensions
as $$
declare
  battle funrun_game.challenges;
  cutoff timestamptz;
begin
  if not exists (
    select 1 from funrun_game.challenges
    where state in ('attempt','contested') and deadline <= clock_timestamp()
  ) then return; end if;
  perform funrun_game.lock_writes();
  cutoff := clock_timestamp();
  update funrun_game.challenges set state = 'expired'
  where state = 'attempt' and deadline <= cutoff;

  for battle in select * from funrun_game.challenges where state = 'contested' and deadline <= cutoff loop
    update funrun_game.territories set
      owner = battle.attacker, basis_m = battle.attack_distance_m, target_m = battle.attack_distance_m
    where id = battle.territory and owner = battle.defender;
    if not found then raise exception 'Invalid ownership state'; end if;
    update funrun_game.challenges set state = 'transferred' where id = battle.id;
    insert into funrun_game.events (territory,actor,recipient,kind,challenge)
    values (battle.territory,battle.attacker,battle.defender,'transferred',battle.id);
  end loop;
end $$;

create function funrun_game.territory_view(t funrun_game.territories, caller uuid, include_shape boolean)
returns jsonb language sql stable
set search_path = pg_catalog, extensions
as $$
  select jsonb_build_object(
    'id',t.id,'name',t.name,'ownerName',p.display_name,'mine',t.owner=caller,
    'areaM2',st_area(t.shape::geography),'basisM',t.basis_m,'targetM',t.target_m,
    'captureKind',t.capture_kind,'state',coalesce(c.state,'owned'),
    'deadline',c.deadline,'defenseM',c.attack_inside_m,'myAttempt',coalesce(c.attacker=caller,false),
    'lastEligibleM',(select s.result->'eligibleM' from funrun_game.submissions s
      where s.actor=caller and s.challenge=c.id and s.result?'eligibleM'
      order by s.received_at desc limit 1)
  ) || case when include_shape then jsonb_build_object('geometry',st_asgeojson(t.shape,9)::jsonb) else '{}'::jsonb end
  from public.profiles p
  left join funrun_game.challenges c on c.territory=t.id and c.state in ('attempt','contested')
  where p.id=t.owner
$$;

create function public.funrun_territories(west double precision, south double precision, east double precision, north double precision)
returns jsonb language plpgsql security definer
set search_path = pg_catalog, extensions
as $$
declare
  caller uuid := funrun_game.actor();
  box geometry;
begin
  perform funrun_game.reconcile();
  if not coalesce(west between -180 and 180 and east between -180 and 180 and
     south between -90 and 90 and north between -90 and 90 and
     east-west > 0 and east-west <= 5 and north-south > 0 and north-south <= 5,false) then
    return '[]'::jsonb;
  end if;
  box := st_makeenvelope(west,south,east,north,4326);
  return coalesce((select jsonb_agg(item) from (
    select funrun_game.territory_view(t,caller,true) as item
    from funrun_game.territories t where st_intersects(t.shape,box)
    order by (t.owner=caller) desc, t.id limit 100
  ) picked),'[]'::jsonb);
end $$;

create function public.funrun_game_home()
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
    'name',name,'count',count,'areaM2',area,'rank',position,'mine',id=caller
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
      select e.id as event_id,jsonb_build_object('id',e.id,'kind',e.kind,'name',t.name,
        'at',e.created_at,'incoming',e.recipient=caller) as item
      from funrun_game.events e join funrun_game.territories t on t.id=e.territory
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

create function public.funrun_configure(p_territory uuid, p_name text, p_target_m double precision)
returns jsonb language plpgsql security definer
set search_path = pg_catalog, extensions
as $$
declare
  caller uuid := funrun_game.actor();
  item funrun_game.territories;
begin
  perform funrun_game.lock_writes();
  perform funrun_game.reconcile();
  select * into item from funrun_game.territories where id=p_territory and owner=caller;
  if not found then raise insufficient_privilege using message='Only the owner may configure a territory'; end if;
  if exists (select 1 from funrun_game.challenges where territory=item.id and state in ('attempt','contested')) then
    raise invalid_parameter_value using message='Challenge settings are locked during an attack or defense';
  end if;
  if not coalesce(p_target_m between item.basis_m and item.basis_m*3 and char_length(btrim(p_name)) between 2 and 40,false) then
    raise invalid_parameter_value using message='Enter a name and a target within the displayed range';
  end if;
  update funrun_game.territories set name=btrim(p_name), target_m=p_target_m
  where id=item.id returning * into item;
  insert into funrun_game.events (territory,actor,kind) values (item.id,caller,'challenge_set');
  return funrun_game.territory_view(item,caller,true);
end $$;

create function public.funrun_begin_challenge(p_territory uuid, p_kind text)
returns jsonb language plpgsql security definer
set search_path = pg_catalog, extensions
as $$
declare
  caller uuid := funrun_game.actor();
  item funrun_game.territories;
  battle funrun_game.challenges;
  now_at timestamptz;
begin
  perform funrun_game.lock_writes();
  perform funrun_game.reconcile();
  now_at := clock_timestamp();
  select * into item from funrun_game.territories where id=p_territory;
  if not found then raise invalid_parameter_value using message='Territory unavailable'; end if;
  select * into battle from funrun_game.challenges where territory=item.id and state in ('attempt','contested');

  if p_kind='attack' and item.owner<>caller then
    if battle.id is null then
      if exists (select 1 from funrun_game.challenges where state='attempt' and attacker=caller) then
        raise invalid_parameter_value using message='Finish or cancel your current attack attempt first';
      end if;
      insert into funrun_game.challenges (territory,attacker,defender,opened_at,deadline,target_m)
      values (item.id,caller,item.owner,now_at,now_at+interval '6 hours',item.target_m)
      returning * into battle;
    elsif battle.state<>'attempt' or battle.attacker<>caller then
      raise invalid_parameter_value using message='This territory already has an active challenge';
    end if;
  elsif p_kind='defense' and item.owner=caller and battle.state='contested' and battle.defender=caller then
    null;
  else
    raise insufficient_privilege using message='This challenge is unavailable to you';
  end if;
  return jsonb_build_object('id',battle.id,'kind',p_kind,'name',item.name,
    'targetM',case when p_kind='attack' then battle.target_m else battle.attack_inside_m end,
    'deadline',battle.deadline,'geometry',st_asgeojson(item.shape,9)::jsonb);
end $$;

create function public.funrun_cancel_attack(p_territory uuid)
returns void language plpgsql security definer
set search_path = pg_catalog
as $$
declare
  caller uuid := funrun_game.actor();
begin
  perform funrun_game.lock_writes();
  update funrun_game.challenges set state='failed'
  where territory=p_territory and attacker=caller and state='attempt';
end $$;

create function public.funrun_submit(
  p_activity_id text,p_kind text,p_challenge uuid,p_evidence jsonb
)
returns jsonb language plpgsql security definer
set search_path = pg_catalog, extensions
as $$
declare
  caller uuid := funrun_game.actor();
  now_at timestamptz;
  digest bytea;
  receipt jsonb;
  battle funrun_game.challenges;
  item funrun_game.territories;
  paths geometry[];
  tolerances double precision[];
  captured geometry;
  consumed geometry;
  capture_kind text;
  total_m double precision := 0;
  inside_m double precision := 0;
  point_count int;
  start_at timestamptz;
  end_at timestamptz;
begin
  if not coalesce(p_activity_id ~ '^[0-9]{10,16}$' and p_kind in ('claim','attack','defense')
     and (p_kind='claim')=(p_challenge is null) and p_evidence is not null and
     octet_length(p_evidence::text)<=2500000,false) then
    return jsonb_build_object('status','rejected','reason','Invalid territory submission');
  end if;
  perform funrun_game.lock_writes();
  select s.result into receipt from funrun_game.submissions s
  where s.actor=caller and s.activity_id=p_activity_id;
  if found then return receipt; end if;
  digest := sha256(convert_to(p_evidence::text,'UTF8'));
  if exists (select 1 from funrun_game.submissions s where s.actor=caller and s.evidence_hash=digest) then
    return jsonb_build_object('status','rejected','reason','This GPS evidence was already submitted');
  end if;
  perform funrun_game.reconcile();
  now_at := clock_timestamp();

  if p_kind<>'claim' then
    select * into battle from funrun_game.challenges where id=p_challenge;
    if battle.id is null or battle.deadline<=now_at or
       not ((p_kind='attack' and battle.state='attempt' and battle.attacker=caller) or
            (p_kind='defense' and battle.state='contested' and battle.defender=caller)) then
      return jsonb_build_object('status','rejected','reason','This challenge is unavailable or its deadline passed');
    end if;
    select * into item from funrun_game.territories where id=battle.territory;
  end if;

  begin
    with fixes as materialized (
      select * from funrun_game.measured(p_evidence,now_at)
    ), lines as (
      select path_num,st_makeline(point order by ordinal) as geom,
        greatest(4,least(12,((array_agg(accuracy order by ordinal))[1] +
          (array_agg(accuracy order by ordinal desc))[1])/2)) as tolerance,
        count(*) as points
      from fixes group by path_num having count(*)>=2
    )
    select array_agg(geom order by path_num), array_agg(tolerance order by path_num),
      coalesce(sum(st_length(geom::geography)),0), coalesce(sum(points),0)
    into paths,tolerances,total_m,point_count from lines;
    start_at := to_timestamp(((p_evidence->0->>'start')::bigint)::double precision / 1000);
    end_at := to_timestamp(((p_evidence->-1->>'end')::bigint)::double precision / 1000);
  exception when data_exception then
    receipt := jsonb_build_object('status','rejected','reason','Invalid GPS evidence');
  end;
  if receipt is null and (point_count<3 or total_m<10) then
    receipt := jsonb_build_object('status','rejected','reason','Too few usable measured GPS segments');
  end if;
  if receipt is null and p_kind<>'claim' and
     (start_at < case when p_kind='attack' then battle.opened_at else battle.contested_at end
       or end_at > now_at or end_at > battle.deadline) then
    receipt := jsonb_build_object('status','rejected','reason','Activity is outside the challenge window');
  end if;

  if receipt is null and p_kind='claim' then
    select g.shape,g.kind into captured,capture_kind from funrun_game.capture(paths,tolerances) g;
    if captured is null or st_isempty(captured) or st_xmax(captured)-st_xmin(captured)>180 then
      receipt := jsonb_build_object('status','rejected','reason','No supported territory geometry');
    else
      select st_union(t.shape) into consumed from funrun_game.territories t where st_intersects(t.shape,captured);
      if consumed is not null then
        captured := funrun_game.polygons(st_difference(captured,consumed));
      end if;
      if st_isempty(captured) or st_area(captured::geography)<1 then
        receipt := jsonb_build_object('status','no_area','reason','No unclaimed area on this route');
      else
        insert into funrun_game.territories (owner,shape,capture_kind,basis_m,target_m)
        values (caller,captured,capture_kind,total_m,total_m) returning * into item;
        insert into funrun_game.events (territory,actor,kind,activity_id)
        values (item.id,caller,'claimed',p_activity_id);
        receipt := jsonb_build_object('status','claimed','territory',funrun_game.territory_view(item,caller,true));
      end if;
    end if;
  elsif receipt is null then
    -- Clip every measured edge separately so legitimate laps remain cumulative.
    -- Intersections are geometrical; the resulting lengths are measured on the spheroid.
    select least(total_m,coalesce(sum(st_length(st_collectionextract(st_intersection(
      st_makeline(st_pointn(p.path,n),st_pointn(p.path,n+1)),item.shape),2)::geography)),0))
    into inside_m from unnest(paths) p(path) cross join lateral generate_series(1,st_npoints(p.path)-1) n;
    if p_kind='attack' and inside_m>=battle.target_m then
      update funrun_game.challenges set state='contested',contested_at=clock_timestamp(),
        deadline=clock_timestamp()+interval '24 hours',attack_inside_m=inside_m,attack_distance_m=total_m
      where id=battle.id returning * into battle;
      insert into funrun_game.events (territory,actor,recipient,kind,activity_id,challenge)
      values (item.id,caller,battle.defender,'contested',p_activity_id,battle.id);
      receipt := jsonb_build_object('status','contested','eligibleM',inside_m,'deadline',battle.deadline);
    elsif p_kind='defense' and inside_m>=battle.attack_inside_m then
      update funrun_game.challenges set state='defended' where id=battle.id;
      insert into funrun_game.events (territory,actor,recipient,kind,activity_id,challenge)
      values (item.id,caller,battle.attacker,'defended',p_activity_id,battle.id);
      receipt := jsonb_build_object('status','defended','eligibleM',inside_m);
    else
      receipt := jsonb_build_object('status','short','eligibleM',inside_m,'reason','Target not reached in this activity');
    end if;
  end if;

  insert into funrun_game.submissions (actor,activity_id,kind,challenge,received_at,distance_m,result,evidence_hash)
  values (caller,p_activity_id,p_kind,p_challenge,now_at,total_m,receipt,digest);
  return receipt;
end $$;

revoke all on all functions in schema funrun_game from public, anon, authenticated;
revoke all on function public.funrun_territories(double precision,double precision,double precision,double precision),
  public.funrun_game_home(),public.funrun_configure(uuid,text,double precision),
  public.funrun_begin_challenge(uuid,text),public.funrun_cancel_attack(uuid),
  public.funrun_submit(text,text,uuid,jsonb) from public, anon, authenticated;
grant execute on function public.funrun_territories(double precision,double precision,double precision,double precision),
  public.funrun_game_home(),public.funrun_configure(uuid,text,double precision),
  public.funrun_begin_challenge(uuid,text),public.funrun_cancel_attack(uuid),
  public.funrun_submit(text,text,uuid,jsonb) to authenticated;
notify pgrst, 'reload schema';
commit;
