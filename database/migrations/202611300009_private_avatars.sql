begin;

alter table public.profiles add column avatar_path text;
alter table public.profiles add constraint profile_avatar_owned_path check (
  avatar_path is null or (split_part(avatar_path,'/',1)=id::text and
  avatar_path ~ '^[a-f0-9-]{36}/[0-9]+-[a-f0-9]+\.jpg$')
);

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('funrun-avatars','funrun-avatars',false,2097152,array['image/jpeg']);

-- The same visibility calculation is used when returning a path and when
-- Storage grants access to the currently registered object.
create function public.funrun_avatar_path(p_athlete uuid)
returns text language sql stable security definer set search_path=pg_catalog as $$
  select p.avatar_path from public.profiles p
  where p.id=p_athlete and auth.uid() is not null and (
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

create policy "FunRun avatar read" on storage.objects
for select to authenticated
using (bucket_id='funrun-avatars' and (
  split_part(name,'/',1)=(select auth.uid())::text or
  case when name ~ '^[a-f0-9-]{36}/[0-9]+-[a-f0-9]+\.jpg$'
    then name=public.funrun_avatar_path(split_part(name,'/',1)::uuid) else false end
));

create policy "FunRun avatar upload" on storage.objects
for insert to authenticated
with check (bucket_id='funrun-avatars' and split_part(name,'/',1)=(select auth.uid())::text
  and name ~ '^[a-f0-9-]{36}/[0-9]+-[a-f0-9]+\.jpg$');

create policy "FunRun obsolete avatar removal" on storage.objects
for delete to authenticated
using (bucket_id='funrun-avatars' and split_part(name,'/',1)=(select auth.uid())::text
  and name is distinct from public.funrun_avatar_path((select auth.uid())));

-- New objects are immutable. A compare-and-set profile update publishes the
-- uploaded object before the previous one becomes eligible for removal.
create function public.funrun_set_avatar(p_path text,p_expected text)
returns void language plpgsql security definer set search_path=pg_catalog as $$
declare caller uuid:=funrun_game.actor();
begin
  if p_path is not null and (
    split_part(p_path,'/',1)<>caller::text or
    p_path !~ '^[a-f0-9-]{36}/[0-9]+-[a-f0-9]+\.jpg$' or
    not exists(select 1 from storage.objects o where o.bucket_id='funrun-avatars' and
      o.name=p_path and o.metadata->>'mimetype'='image/jpeg')
  ) then raise invalid_parameter_value using message='Upload a supported photo first.'; end if;
  update public.profiles set avatar_path=p_path
  where id=caller and avatar_path is not distinct from p_expected;
  if not found then raise serialization_failure using message='The profile photo changed. Refresh and try again.'; end if;
end $$;

revoke all on function public.funrun_avatar_path(uuid),public.funrun_set_avatar(text,text) from public,anon,authenticated;
grant execute on function public.funrun_avatar_path(uuid),public.funrun_set_avatar(text,text) to authenticated;
notify pgrst,'reload schema';
commit;
