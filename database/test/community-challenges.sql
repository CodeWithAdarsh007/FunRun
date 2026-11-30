begin;
set local search_path=pg_catalog,extensions;
set local timezone='Asia/Kolkata';

insert into auth.users values
 ('dc000000-0000-4000-8000-000000000001'),('dc000000-0000-4000-8000-000000000002');
insert into public.profiles(id,display_name)
select id,'Challenge QA' from auth.users where id::text like 'dc00%';

do $$
declare
  athlete uuid := 'dc000000-0000-4000-8000-000000000001';
  other uuid := 'dc000000-0000-4000-8000-000000000002';
  area uuid;
  first_territory uuid;
  second_territory uuid;
  third_territory uuid;
  shape geometry := st_multi(st_makeenvelope(-10,-20,-9.999,-19.999,4326));
  monthly timestamptz := (select starts_at from funrun_community.period(now(),'monthly'));
  weekly timestamptz := (select starts_at from funrun_community.period(now(),'weekly'));
  original_join timestamptz;
  completed timestamptz;
begin
  assert (select starts_at from funrun_community.period('2026-11-30 00:00Z','weekly'))='2026-11-30 00:00Z';
  assert (select ends_at from funrun_community.period('2026-11-29 23:59:59Z','weekly'))='2026-11-30 00:00Z';
  assert (select starts_at from funrun_community.period('2026-11-27 23:59:59Z','weekend'))='2026-11-28 00:00Z';
  assert (select ends_at from funrun_community.period('2026-11-28 00:00Z','weekend'))='2026-11-30 00:00Z';
  assert (select ends_at from funrun_community.period('2028-02-29 12:00Z','monthly'))='2028-03-01 00:00Z';

  execute 'set local role anon';
  assert jsonb_array_length(public.funrun_community_home()->'catalog')=7;
  assert jsonb_array_length(public.funrun_community_home()->'joined')=0;
  begin
    perform public.funrun_join_community('weekly-10k',weekly);
    raise exception 'anonymous join was allowed';
  exception when insufficient_privilege then null; end;
  execute 'reset role';

  perform set_config('request.jwt.claim.sub',athlete::text,true);
  execute 'set local role authenticated';
  perform public.funrun_join_community('guardian',monthly);
  perform public.funrun_join_community('ground-hunter',monthly);
  perform public.funrun_join_community('weekly-10k',weekly);
  begin
    perform public.funrun_join_community('weekly-10k',weekly-interval '7 days');
    raise exception 'expired period join was allowed';
  exception when invalid_parameter_value then null; end;
  assert jsonb_array_length(public.funrun_community_home()->'joined')=3;
  execute 'reset role';
  select joined_at into original_join from funrun_community.participations where actor=athlete and code='guardian';
  perform public.funrun_join_community('guardian',monthly);
  assert (select joined_at from funrun_community.participations where actor=athlete and code='guardian')=original_join;

  insert into funrun_game.territories(owner,shape,capture_kind,basis_m,target_m)
    values(athlete,shape,'area',100,100) returning id into area;
  insert into funrun_game.events(territory,actor,kind,created_at) values
    (area,athlete,'defended',original_join-interval '1 second'),(area,other,'defended',clock_timestamp()),
    (area,athlete,'challenge_set',clock_timestamp());
  assert (select progress from funrun_community.participations where actor=athlete and code='guardian')=0;
  insert into funrun_game.events(territory,actor,kind) values(area,athlete,'defended');
  select completed_at into completed from funrun_community.participations where actor=athlete and code='guardian';
  assert completed is not null;
  insert into funrun_game.events(territory,actor,kind) values(area,athlete,'defended');
  assert (select progress=1 and completed_at=completed from funrun_community.participations where actor=athlete and code='guardian');

  insert into funrun_game.territories(owner,shape,capture_kind,basis_m,target_m)
    values(athlete,st_translate(shape,1,0),'area',100,100) returning id into first_territory;
  insert into funrun_game.territories(owner,shape,capture_kind,basis_m,target_m)
    values(athlete,st_translate(shape,2,0),'area',100,100) returning id into second_territory;
  insert into funrun_game.territories(owner,shape,capture_kind,basis_m,target_m)
    values(athlete,st_translate(shape,3,0),'area',100,100) returning id into third_territory;
  insert into funrun_game.events(territory,actor,kind) values
    (first_territory,athlete,'claimed'),(second_territory,athlete,'claimed'),(third_territory,athlete,'claimed');
  assert (select progress=3 and completed_at is not null from funrun_community.participations where actor=athlete and code='ground-hunter');
  assert (select progress=0 and completed_at is null from funrun_community.participations where actor=athlete and code='weekly-10k');

  perform set_config('request.jwt.claim.sub',other::text,true);
  execute 'set local role authenticated';
  assert jsonb_array_length(public.funrun_community_home()->'joined')=0;
  execute 'reset role';
  delete from public.profiles where id=athlete;
  assert not exists(select 1 from funrun_community.participations where actor=athlete);
end $$;
rollback;
