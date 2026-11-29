begin;

create function pg_temp.social_assert(ok boolean, label text) returns void
language plpgsql as $$
begin
  if ok is distinct from true then raise exception 'FAIL: %',label; end if;
end $$;

insert into auth.users(id) values
 ('a0000000-0000-0000-0000-000000000021'),
 ('b0000000-0000-0000-0000-000000000022'),
 ('c0000000-0000-0000-0000-000000000023');
insert into public.profiles(id,display_name,username,discoverable)
values ('a0000000-0000-0000-0000-000000000021','Athlete A','athlete_a',true),
 ('b0000000-0000-0000-0000-000000000022','Athlete B','athlete_b',true),
 ('c0000000-0000-0000-0000-000000000023','Athlete C','athlete_c',false);

do $$
declare
  a uuid:='a0000000-0000-0000-0000-000000000021';
  b uuid:='b0000000-0000-0000-0000-000000000022';
  c uuid:='c0000000-0000-0000-0000-000000000023';
  found_athlete jsonb;
begin
  perform set_config('request.jwt.claim.sub',a::text,true);
  found_athlete:=public.funrun_find_athlete('athlete_b')->'profile';
  perform pg_temp.social_assert(found_athlete->>'name'='Athlete B' and not(found_athlete ? 'email'),'exact lookup supplies only limited profile fields');
  perform pg_temp.social_assert(public.funrun_find_athlete('athlete_c')->'profile'='null'::jsonb,'undiscoverable profile stays private');
  begin
    perform public.funrun_friend(a,'send');
    raise exception 'self request accepted';
  exception when invalid_parameter_value then null;
  end;
  begin
    perform public.funrun_update_athlete('Athlete A','ATHLETE_B','',true,true);
    raise exception 'duplicate username accepted';
  exception when unique_violation then null;
  end;
  perform public.funrun_friend(b,'send');
  perform public.funrun_friend(b,'send');
  perform pg_temp.social_assert(jsonb_array_length(public.funrun_social_home()->'friends')=1,'duplicate requests are idempotent');
  begin
    perform public.funrun_friend(b,'accept');
    raise exception 'sender accepted own request';
  exception when insufficient_privilege then null;
  end;
  perform public.funrun_friend(b,'cancel');
  perform pg_temp.social_assert(jsonb_array_length(public.funrun_social_home()->'friends')=0,'cancel removes outgoing request');
  perform public.funrun_friend(b,'send');

  perform set_config('request.jwt.claim.sub',b::text,true);
  perform public.funrun_friend(a,'decline');
  perform pg_temp.social_assert(jsonb_array_length(public.funrun_social_home()->'friends')=0,'decline removes incoming request');
  perform public.funrun_friend(a,'send');
  perform public.funrun_share_activity('1700000000100','Outdoor walk','Walk',1450,860,true);

  perform set_config('request.jwt.claim.sub',a::text,true);
  perform pg_temp.social_assert(jsonb_array_length(public.funrun_social_home()->'feed')=0,'pending contacts cannot see shared activities');
  perform public.funrun_friend(b,'accept');
  found_athlete:=public.funrun_social_home();
  perform pg_temp.social_assert(found_athlete->'friends'->0->>'state'='accepted' and
    found_athlete->'feed'->0->>'title'='Outdoor walk' and not (found_athlete->'feed'->0 ? 'geometry'),
    'accepted friend sees statistics without location');
  perform public.funrun_friend(b,'remove');
  perform pg_temp.social_assert(jsonb_array_length(public.funrun_social_home()->'feed')=0,'removal revokes access');
  perform public.funrun_friend(b,'block');

  perform set_config('request.jwt.claim.sub',b::text,true);
  begin
    perform public.funrun_friend(a,'send');
    raise exception 'blocked user could send a request';
  exception when insufficient_privilege then null;
  end;
  perform pg_temp.social_assert(public.funrun_find_athlete('athlete_a')->'profile'='null'::jsonb,'blocked user cannot search blocker');
  perform public.funrun_share_activity('1700000000100','Outdoor walk','Walk',0,0,false);
  perform pg_temp.social_assert(jsonb_array_length(public.funrun_social_home()->'sharedIds')=0,'unshare removes published summary');

  perform set_config('request.jwt.claim.sub',c::text,true);
  perform pg_temp.social_assert(jsonb_array_length(public.funrun_social_home()->'feed')=0,'unrelated users cannot read summaries');
  for i in 1..15 loop perform public.funrun_find_athlete('athlete_a'); end loop;
  perform pg_temp.social_assert((public.funrun_find_athlete('athlete_a')->>'rateLimited')::boolean,'search is throttled');
  perform pg_temp.social_assert(not has_function_privilege('anon','public.funrun_social_home()','EXECUTE')
    and not has_table_privilege('authenticated','funrun_social.shares','SELECT'),'private tables and anonymous RPC access are denied');
end $$;
rollback;
