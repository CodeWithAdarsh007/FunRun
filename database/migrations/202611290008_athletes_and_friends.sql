begin;
alter table public.profiles
  add column username text check (username ~ '^[a-z0-9_]{3,24}$'),
  add column bio text not null default '' check (char_length(bio) <= 160),
  add column discoverable boolean not null default false,
  add column friend_requests boolean not null default true;
create unique index profiles_unique_username on public.profiles(username) where username is not null;

create schema funrun_social;
revoke all on schema funrun_social from public,anon,authenticated;
alter default privileges in schema funrun_social revoke execute on functions from public;

create table funrun_social.connections (
  low_id uuid references public.profiles(id) on delete cascade,
  high_id uuid references public.profiles(id) on delete cascade,
  sender uuid not null check (sender in (low_id,high_id)),
  created_at timestamptz not null default clock_timestamp(),
  accepted_at timestamptz,
  primary key(low_id,high_id),
  check(low_id<high_id)
);
create index social_connections_high on funrun_social.connections(high_id);
create table funrun_social.blocks (
  actor uuid references public.profiles(id) on delete cascade,
  target uuid references public.profiles(id) on delete cascade,
  primary key(actor,target),
  check(actor<>target)
);
create table funrun_social.quotas (
  actor uuid references public.profiles(id) on delete cascade,
  operation text,
  period timestamptz not null,
  count int not null,
  primary key(actor,operation)
);
create table funrun_social.shares (
  actor uuid references public.profiles(id) on delete cascade,
  activity_id text,
  title text not null check (char_length(title) between 1 and 80),
  mode text not null check (mode in ('Run','Walk')),
  distance_m double precision not null check(distance_m between 0 and 1000000),
  moving_s double precision not null check(moving_s between 0 and 172800),
  shared_at timestamptz not null default clock_timestamp(),
  primary key(actor,activity_id)
);
create index social_shares_recent on funrun_social.shares(actor,shared_at desc);
alter table funrun_social.connections enable row level security;
alter table funrun_social.blocks enable row level security;
alter table funrun_social.quotas enable row level security;
alter table funrun_social.shares enable row level security;
create policy social_api_only on funrun_social.connections as restrictive for all to anon,authenticated using(false) with check(false);
create policy blocks_api_only on funrun_social.blocks as restrictive for all to anon,authenticated using(false) with check(false);
create policy quotas_api_only on funrun_social.quotas as restrictive for all to anon,authenticated using(false) with check(false);
create policy shares_api_only on funrun_social.shares as restrictive for all to anon,authenticated using(false) with check(false);
revoke all on all tables in schema funrun_social from public,anon,authenticated;

create function funrun_social.rate(caller uuid, op text, max_count int, window_length interval)
returns boolean language sql set search_path=pg_catalog as $$
  insert into funrun_social.quotas as q(actor,operation,period,count)
    values(caller,op,clock_timestamp(),1)
  on conflict(actor,operation) do update set
    period=case when q.period+window_length<=clock_timestamp() then clock_timestamp() else q.period end,
    count=case when q.period+window_length<=clock_timestamp() then 1 else q.count+1 end
  returning count<=max_count
$$;

create function public.funrun_update_athlete(p_name text,p_username text,p_bio text,p_visible boolean,p_requests boolean)
returns void language plpgsql security definer set search_path=pg_catalog as $$
declare
  caller uuid:=funrun_game.actor();
  handle text:=nullif(lower(btrim(p_username)),'');
begin
  if not coalesce(char_length(btrim(p_name)) between 2 and 40
    and (handle is null or handle ~ '^[a-z0-9_]{3,24}$') and char_length(p_bio)<=160
    and p_visible is not null and p_requests is not null and (not p_visible or handle is not null),false)
  then raise invalid_parameter_value using message='Check the name, username and profile visibility.'; end if;
  update public.profiles set display_name=btrim(p_name),username=handle,bio=btrim(p_bio),
    discoverable=p_visible,friend_requests=p_requests where id=caller;
end $$;

create function public.funrun_find_athlete(p_username text)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
  caller uuid:=funrun_game.actor();
  profile jsonb;
begin
  if not coalesce(lower(btrim(p_username)) ~ '^[a-z0-9_]{3,24}$',false) then
    return jsonb_build_object('profile',null);
  end if;
  if not funrun_social.rate(caller,'search',15,interval '1 minute') then
    return jsonb_build_object('rateLimited',true);
  end if;
  select jsonb_build_object('id',p.id,'name',p.display_name,'username',p.username,'bio',p.bio,
    'requests',p.friend_requests,'discoverable',p.discoverable) into profile
  from public.profiles p where p.username=lower(btrim(p_username)) and p.discoverable and p.id<>caller
  and not exists(select 1 from funrun_social.blocks b
    where (b.actor=caller and b.target=p.id) or (b.actor=p.id and b.target=caller));
  return jsonb_build_object('profile',profile);
end $$;

create function public.funrun_friend(p_target uuid,p_action text)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare
  caller uuid:=funrun_game.actor();
  lo uuid:=least(caller,p_target);
  hi uuid:=greatest(caller,p_target);
  existing funrun_social.connections;
begin
  if p_target is null or p_target=caller or p_action is null
    or not exists(select 1 from public.profiles where id=p_target) then
    raise invalid_parameter_value using message='Athlete unavailable.';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('funrun-friend:'||lo::text||hi::text,0));
  select * into existing from funrun_social.connections where low_id=lo and high_id=hi;
  if p_action='block' then
    insert into funrun_social.blocks values(caller,p_target) on conflict do nothing;
    delete from funrun_social.connections where low_id=lo and high_id=hi;
  elsif p_action='unblock' then
    delete from funrun_social.blocks where actor=caller and target=p_target;
  elsif p_action='send' then
    if existing.low_id is not null then return jsonb_build_object('ok',true); end if;
    if not exists(select 1 from public.profiles where id=p_target and discoverable and friend_requests)
      or exists(select 1 from funrun_social.blocks
        where (actor=caller and target=p_target) or (actor=p_target and target=caller))
    then raise insufficient_privilege using message='This athlete cannot receive a request.'; end if;
    if not funrun_social.rate(caller,'request',20,interval '1 day') then
      return jsonb_build_object('rateLimited',true);
    end if;
    insert into funrun_social.connections(low_id,high_id,sender) values(lo,hi,caller);
  elsif p_action='accept' and existing.sender=p_target and existing.accepted_at is null then
    update funrun_social.connections set accepted_at=clock_timestamp() where low_id=lo and high_id=hi;
  elsif (p_action='remove' and existing.accepted_at is not null)
    or (p_action='cancel' and existing.sender=caller and existing.accepted_at is null)
    or (p_action='decline' and existing.sender=p_target and existing.accepted_at is null) then
    delete from funrun_social.connections where low_id=lo and high_id=hi;
  else raise insufficient_privilege using message='That action is unavailable.';
  end if;
  return jsonb_build_object('ok',true);
end $$;

create function public.funrun_share_activity(p_id text,p_title text,p_mode text,p_distance_m double precision,p_moving_s double precision,p_share boolean)
returns void language plpgsql security definer set search_path=pg_catalog as $$
declare caller uuid:=funrun_game.actor();
begin
  if not coalesce(p_id ~ '^[0-9]{10,16}$' and p_share is not null,false) then
    raise invalid_parameter_value using message='Activity is unavailable.';
  end if;
  if p_share then
    insert into funrun_social.shares(actor,activity_id,title,mode,distance_m,moving_s)
    values(caller,p_id,btrim(p_title),p_mode,p_distance_m,p_moving_s)
    on conflict(actor,activity_id) do update set title=excluded.title,mode=excluded.mode,
      distance_m=excluded.distance_m,moving_s=excluded.moving_s;
  else
    delete from funrun_social.shares where actor=caller and activity_id=p_id;
  end if;
end $$;

create function public.funrun_social_home()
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
      'claims',(select count(distinct territory) from funrun_game.events where actor=caller and kind='claimed'),
      'first',(select min(created_at) from funrun_game.events where actor=caller and kind='claimed'),
      'fifth',(select min(created_at) from funrun_game.events where actor=caller and kind='claimed'
        group by territory order by min(created_at) offset 4 limit 1),
      'guardian',(select min(created_at) from funrun_game.events where actor=caller and kind='defended'),
      'conqueror',(select min(created_at) from funrun_game.events where actor=caller and kind='transferred'),
      'largest',(select max((result->'territory'->>'areaM2')::float8) from funrun_game.submissions where actor=caller and result->>'status'='claimed')
    )
  );
end $$;

revoke all on all functions in schema funrun_social from public,anon,authenticated;
revoke all on function public.funrun_update_athlete(text,text,text,boolean,boolean),
  public.funrun_find_athlete(text),public.funrun_friend(uuid,text),
  public.funrun_share_activity(text,text,text,double precision,double precision,boolean),public.funrun_social_home()
  from public,anon,authenticated;
grant execute on function public.funrun_update_athlete(text,text,text,boolean,boolean),
  public.funrun_find_athlete(text),public.funrun_friend(uuid,text),
  public.funrun_share_activity(text,text,text,double precision,double precision,boolean),public.funrun_social_home()
  to authenticated;
notify pgrst,'reload schema';
commit;
