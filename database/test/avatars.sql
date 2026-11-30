begin;
insert into auth.users(id) values
 ('a0000000-0000-0000-0000-000000000091'),
 ('b0000000-0000-0000-0000-000000000092');
insert into public.profiles(id, display_name, username, discoverable) values
 ('a0000000-0000-0000-0000-000000000091','Photo A','photo_a',false),
 ('b0000000-0000-0000-0000-000000000092','Photo B','photo_b',true);
set local role authenticated;
do $$
declare
  a uuid := 'a0000000-0000-0000-0000-000000000091';
  b uuid := 'b0000000-0000-0000-0000-000000000092';
  first_name text := a||'/100-aaa.jpg';
  second_name text := a||'/101-bbb.jpg';
  rows_changed integer;
begin
  perform set_config('request.jwt.claim.sub',a::text,true);
  begin
    insert into storage.objects(bucket_id,name,metadata)
      values('funrun-avatars',b||'/100-aaa.jpg','{"mimetype":"image/jpeg"}');
    raise exception 'foreign upload was allowed';
  exception when insufficient_privilege then null;
  end;
  insert into storage.objects(bucket_id,name,metadata) values
    ('funrun-avatars',first_name,'{"mimetype":"image/jpeg"}'),
    ('funrun-avatars',second_name,'{"mimetype":"image/jpeg"}');
  perform public.funrun_set_avatar(first_name,null);
  if public.funrun_avatar_path(a) is distinct from first_name then raise exception 'owner cannot read upload'; end if;
  delete from storage.objects where name=first_name;
  get diagnostics rows_changed=row_count;
  if rows_changed<>0 then raise exception 'active avatar was removed'; end if;
  perform public.funrun_set_avatar(second_name,first_name);
  begin
    perform public.funrun_set_avatar(null,first_name);
    raise exception 'stale replacement succeeded';
  exception when serialization_failure then null;
  end;
  delete from storage.objects where name=first_name;
  get diagnostics rows_changed=row_count;
  if rows_changed<>1 then raise exception 'obsolete avatar was not removed'; end if;

  perform set_config('request.jwt.claim.sub',b::text,true);
  if public.funrun_avatar_path(a) is not null or exists(select 1 from storage.objects where name=second_name)
    then raise exception 'private photo leaked to an unrelated profile'; end if;

  perform set_config('request.jwt.claim.sub',a::text,true);
  perform public.funrun_update_athlete('Photo A','photo_a','',true,true);
  perform public.funrun_friend(b,'send');
  perform set_config('request.jwt.claim.sub',b::text,true);
  if not exists(select 1 from storage.objects where name=second_name) then raise exception 'discoverable photo unavailable'; end if;
  perform public.funrun_friend(a,'accept');
  perform set_config('request.jwt.claim.sub',a::text,true);
  perform public.funrun_update_athlete('Photo A','photo_a','',false,true);
  perform set_config('request.jwt.claim.sub',b::text,true);
  if not exists(select 1 from storage.objects where name=second_name) then raise exception 'accepted friend cannot read photo'; end if;
  perform public.funrun_friend(a,'block');
  if public.funrun_avatar_path(a) is not null or exists(select 1 from storage.objects where name=second_name)
    then raise exception 'blocked viewer can read photo'; end if;
  perform set_config('request.jwt.claim.sub',a::text,true);
  perform public.funrun_set_avatar(null,second_name);
  delete from storage.objects where name=second_name;
  if public.funrun_avatar_path(a) is not null or exists(select 1 from storage.objects where name=second_name)
    then raise exception 'remove did not clear the active path and object'; end if;
end $$;
rollback;
