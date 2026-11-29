begin;

create schema if not exists extensions;
create extension if not exists postgis with schema extensions;
set local search_path = pg_catalog, extensions;
do $$
begin
  if not exists (
    select 1 from pg_extension e join pg_namespace n on e.extnamespace = n.oid
    where e.extname = 'postgis' and n.nspname = 'extensions'
  ) then
    raise exception 'FunRun expects PostGIS in the extensions schema. See the Phase B report.';
  end if;
end $$;

create schema funrun_game;
revoke all on schema funrun_game from public, anon, authenticated;

create table funrun_game.territories (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references public.profiles(id) on delete cascade,
  name text not null default 'New territory' check (char_length(btrim(name)) between 2 and 40),
  shape extensions.geometry(MultiPolygon, 4326) not null,
  capture_kind text not null check (capture_kind in ('trail', 'area', 'mixed')),
  basis_m double precision not null check (basis_m > 0),
  target_m double precision not null check (target_m between basis_m and basis_m * 3),
  check (extensions.st_isvalid(shape) and not extensions.st_isempty(shape))
);
create index territories_shape on funrun_game.territories using gist (shape);
create index territories_owner on funrun_game.territories (owner);

create table funrun_game.challenges (
  id uuid primary key default gen_random_uuid(),
  territory uuid not null references funrun_game.territories(id) on delete cascade,
  attacker uuid not null references public.profiles(id) on delete cascade,
  defender uuid not null references public.profiles(id) on delete cascade,
  state text not null default 'attempt' check (state in ('attempt','contested','failed','defended','transferred','expired')),
  opened_at timestamptz not null,
  deadline timestamptz not null,
  target_m double precision not null check (target_m > 0),
  attack_inside_m double precision,
  attack_distance_m double precision,
  contested_at timestamptz,
  check (attacker <> defender),
  check (deadline > opened_at),
  check (state not in ('contested','defended','transferred') or
    (attack_inside_m >= target_m and attack_distance_m >= attack_inside_m and contested_at is not null))
);
create unique index challenges_live_territory on funrun_game.challenges (territory)
  where state in ('attempt','contested');
create unique index challenges_one_attempt_per_player on funrun_game.challenges (attacker)
  where state = 'attempt';
create index challenges_deadlines on funrun_game.challenges (deadline)
  where state in ('attempt','contested');
create index challenges_defender on funrun_game.challenges (defender);
create index challenges_attacker on funrun_game.challenges (attacker);

create table funrun_game.submissions (
  actor uuid not null references public.profiles(id) on delete cascade,
  activity_id text not null check (activity_id ~ '^[0-9]{10,16}$'),
  kind text not null check (kind in ('claim','attack','defense')),
  challenge uuid,
  received_at timestamptz not null,
  distance_m double precision not null,
  result jsonb not null,
  primary key (actor, activity_id)
);
create table funrun_game.events (
  id bigint generated always as identity primary key,
  territory uuid not null references funrun_game.territories(id) on delete cascade,
  actor uuid references public.profiles(id) on delete set null,
  recipient uuid references public.profiles(id) on delete set null,
  kind text not null check (kind in ('claimed','challenge_set','contested','defended','transferred')),
  activity_id text,
  challenge uuid references funrun_game.challenges(id) on delete set null,
  created_at timestamptz not null default clock_timestamp()
);
create index gameplay_events_actor on funrun_game.events (actor, created_at desc);
create index gameplay_events_recipient on funrun_game.events (recipient, created_at desc);

alter table funrun_game.territories enable row level security;
alter table funrun_game.challenges enable row level security;
alter table funrun_game.submissions enable row level security;
alter table funrun_game.events enable row level security;
create policy territory_api_only on funrun_game.territories as restrictive
  for all to anon, authenticated using (false) with check (false);
create policy challenge_api_only on funrun_game.challenges as restrictive
  for all to anon, authenticated using (false) with check (false);
create policy submission_api_only on funrun_game.submissions as restrictive
  for all to anon, authenticated using (false) with check (false);
create policy event_api_only on funrun_game.events as restrictive
  for all to anon, authenticated using (false) with check (false);
revoke all on all tables in schema funrun_game from public, anon, authenticated;
alter default privileges in schema funrun_game revoke execute on functions from public;

-- This server independently reconstructs measured continuous paths from raw fixes.
-- Timestamps are milliseconds since Unix epoch. No inferred points enter distance.
create function funrun_game.measured(evidence jsonb, received timestamptz)
returns table (path_num int, ordinal int, point geometry, accuracy double precision)
language plpgsql stable
set search_path = pg_catalog, extensions
as $$
declare
  seg jsonb;
  fix jsonb;
  start_ms bigint;
  end_ms bigint;
  previous_end bigint;
  first_start bigint;
  previous_ts bigint;
  ts bigint;
  received_ms bigint := (extract(epoch from received) * 1000)::bigint;
  lat double precision;
  lon double precision;
  meters double precision;
  prior geometry;
  prior_accuracy double precision;
  signal_ts bigint;
  count_fixes int := 0;
begin
  if jsonb_typeof(evidence) is distinct from 'array' or octet_length(evidence::text) > 2500000
     or jsonb_array_length(evidence) not between 1 and 200 then
    raise invalid_parameter_value using message = 'Invalid route evidence';
  end if;
  path_num := 0;
  ordinal := 0;
  for seg in select value from jsonb_array_elements(evidence) loop
    if jsonb_typeof(seg->'start') is distinct from 'number' or
       jsonb_typeof(seg->'end') is distinct from 'number' or
       jsonb_typeof(seg->'fixes') is distinct from 'array' then
      raise invalid_parameter_value using message = 'Invalid recording window';
    end if;
    start_ms := (seg->>'start')::bigint;
    end_ms := (seg->>'end')::bigint;
    first_start := coalesce(first_start,start_ms);
    if start_ms < received_ms - 1209600000 or end_ms > received_ms + 120000
       or end_ms < start_ms or end_ms - first_start > 28800000
       or (previous_end is not null and start_ms <= previous_end) then
      raise invalid_parameter_value using message = 'Invalid recording window';
    end if;
    previous_end := end_ms;
    previous_ts := null;
    prior := null;
    signal_ts := null;

    for fix in select value from jsonb_array_elements(seg->'fixes') loop
      count_fixes := count_fixes + 1;
      if count_fixes > 30000 or jsonb_typeof(fix) is distinct from 'array'
         or jsonb_array_length(fix) <> 5 or jsonb_typeof(fix->0) is distinct from 'number'
         or jsonb_typeof(fix->1) is distinct from 'number'
         or jsonb_typeof(fix->2) is distinct from 'number'
         or jsonb_typeof(fix->4) is distinct from 'boolean' then
        raise invalid_parameter_value using message = 'Invalid fix format';
      end if;
      ts := (fix->>0)::bigint;
      if ts < start_ms or ts > end_ms or (previous_ts is not null and ts <= previous_ts) then
        raise invalid_parameter_value using message = 'Invalid fix timestamp';
      end if;
      previous_ts := ts;
      lat := (fix->>1)::double precision;
      lon := (fix->>2)::double precision;
      if not (lat between -90 and 90 and lon between -180 and 180) then
        raise invalid_parameter_value using message = 'Invalid coordinates';
      end if;
      if (fix->>4)::boolean or jsonb_typeof(fix->3) is distinct from 'number' then continue; end if;
      accuracy := (fix->>3)::double precision;
      if not (accuracy between 0 and 30) then continue; end if;
      point := st_setsrid(st_makepoint(lon,lat),4326);
      if prior is null or ts - signal_ts > 10000 or abs(lon - st_x(prior)) > 180 then
        path_num := path_num + 1;
      else
        meters := st_distance(prior::geography, point::geography);
        if meters > greatest(5, 12 * (ts - signal_ts) / 1000.0) then continue; end if;
        signal_ts := ts;
        if meters < greatest(2,least(5,greatest(accuracy,prior_accuracy)/4)) then continue; end if;
      end if;
      signal_ts := ts;
      prior := point;
      prior_accuracy := accuracy;
      ordinal := ordinal + 1;
      return next;
    end loop;
  end loop;
end $$;

create function funrun_game.polygons(g geometry)
returns geometry language sql immutable strict
set search_path = pg_catalog, extensions
as $$
  select st_multi(st_collectionextract(st_makevalid(g),3))
$$;

-- Polygonize noded paths separately. Eligible near-closed continuous loops
-- may snap their final topology vertex, without adding a scored route edge.
create function funrun_game.capture(paths geometry[], tolerances double precision[])
returns table (shape geometry, kind text)
language plpgsql immutable
set search_path = pg_catalog, extensions
as $$
declare
  i int;
  path geometry;
  topology geometry;
  enclosed geometry;
  all_enclosed geometry[] := '{}';
  trails geometry[] := '{}';
  open_part geometry;
  area_union geometry;
  trail_union geometry;
  endpoint_distance double precision;
begin
  for i in 1..coalesce(array_length(paths,1),0) loop
    path := paths[i];
    topology := path;
    if st_npoints(path) >= 4 then
      endpoint_distance := st_distance(st_startpoint(path)::geography, st_endpoint(path)::geography);
      if endpoint_distance <= tolerances[i] and endpoint_distance <= st_length(path::geography) * 0.12 then
        topology := st_setpoint(path,st_npoints(path)-1,st_startpoint(path));
      end if;
    end if;
    select st_unaryunion(st_collect(d.geom)) into enclosed
    from st_dump(st_polygonize(array[st_node(topology)])) d
    where st_area(d.geom::geography) >= 25;

    if enclosed is null then
      open_part := path;
    else
      all_enclosed := array_append(all_enclosed,enclosed);
      -- Noding can round an intersection by fractions of a millimeter. Treat
      -- the measured line touching an enclosed boundary as part of that loop.
      open_part := st_collectionextract(st_difference(path, st_buffer(enclosed::geography,0.1)::geometry),2);
      -- A short residual at a near-closed endpoint is within the closure tolerance.
      if not st_equals(topology,path) and st_length(open_part::geography) <= tolerances[i] then
        open_part := null;
      end if;
    end if;
    if open_part is not null and not st_isempty(open_part) then
      trails := array_append(trails, st_buffer(open_part::geography, 10)::geometry);
    end if;
  end loop;
  area_union := st_unaryunion(st_collect(all_enclosed));
  trail_union := st_unaryunion(st_collect(trails));
  shape := funrun_game.polygons(st_unaryunion(st_collect(array_remove(array[area_union,trail_union],null))));
  kind := case when area_union is null then 'trail' when trail_union is null then 'area' else 'mixed' end;
  return next;
end $$;

revoke all on all functions in schema funrun_game from public, anon, authenticated;
commit;
