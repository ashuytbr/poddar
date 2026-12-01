create extension if not exists vector with schema extensions;

create type public.app_role as enum ('super_admin', 'photographer', 'event_manager');

-- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Users read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "Users insert own profile" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "Users update own profile" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

-- studios
create table public.studios (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique,
  name text not null,
  contact_email text not null default '',
  website text not null default '',
  location text not null default '',
  created_at timestamptz not null default now()
);
create table public.studio_members (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  email text not null,
  user_id uuid,
  created_at timestamptz not null default now()
);
create unique index studio_members_studio_email_idx on public.studio_members (studio_id, lower(email));
create index studio_members_user_idx on public.studio_members (user_id, studio_id);
create index studio_members_email_idx on public.studio_members (lower(email));

create or replace function public.user_studio_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select id from public.studios where owner_id = auth.uid()
  union
  select studio_id from public.studio_members where user_id = auth.uid()
$$;
revoke execute on function public.user_studio_ids() from public, anon;
grant execute on function public.user_studio_ids() to authenticated, service_role;

create or replace function public.owned_studio_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select id from public.studios where owner_id = auth.uid()
$$;
revoke execute on function public.owned_studio_ids() from public, anon;
grant execute on function public.owned_studio_ids() to authenticated, service_role;

grant select, insert, update on public.studios to authenticated;
grant all on public.studios to service_role;
alter table public.studios enable row level security;
create policy "Team and admins read studios" on public.studios for select to authenticated
  using (id in (select public.user_studio_ids()) or (select public.has_role((select auth.uid()), 'super_admin')));
create policy "Photographers create own studio" on public.studios for insert to authenticated
  with check (owner_id = (select auth.uid()) and (select public.has_role((select auth.uid()), 'photographer')));
create policy "Owners update studio" on public.studios for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

grant select, insert, delete on public.studio_members to authenticated;
grant all on public.studio_members to service_role;
alter table public.studio_members enable row level security;
create policy "Team reads members" on public.studio_members for select to authenticated
  using (studio_id in (select public.user_studio_ids()));
create policy "Owners invite members" on public.studio_members for insert to authenticated
  with check (studio_id in (select public.owned_studio_ids()));
create policy "Owners remove members" on public.studio_members for delete to authenticated
  using (studio_id in (select public.owned_studio_ids()));

create or replace function public.link_studio_member()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.email := lower(trim(new.email));
  new.user_id := (select id from auth.users where lower(email) = new.email limit 1);
  return new;
end $$;
create trigger studio_members_link before insert on public.studio_members
  for each row execute function public.link_studio_member();

-- events
create table public.events (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  name text not null,
  event_type text not null default 'Wedding',
  event_date date not null,
  location text not null default '',
  cover_path text,
  status text not null default 'active',
  guest_access_enabled boolean not null default true,
  allow_selfie_search boolean not null default true,
  allow_downloads boolean not null default true,
  allow_original_downloads boolean not null default false,
  guest_access_expires_at timestamptz,
  retention_days integer,
  match_max_distance real not null default 0.5,
  access_token text not null unique default (replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')),
  created_at timestamptz not null default now()
);
create index events_studio_idx on public.events (studio_id, event_date desc);
grant select, insert, update, delete on public.events to authenticated;
grant all on public.events to service_role;
alter table public.events enable row level security;
create policy "Team and admins read events" on public.events for select to authenticated
  using (studio_id in (select public.user_studio_ids()) or (select public.has_role((select auth.uid()), 'super_admin')));
create policy "Owners create events" on public.events for insert to authenticated
  with check (studio_id in (select public.owned_studio_ids()));
create policy "Team updates events" on public.events for update to authenticated
  using (studio_id in (select public.user_studio_ids())) with check (studio_id in (select public.user_studio_ids()));
create policy "Owners delete events" on public.events for delete to authenticated
  using (studio_id in (select public.owned_studio_ids()));

create or replace function public.user_event_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select id from public.events where studio_id in (select public.user_studio_ids())
$$;
revoke execute on function public.user_event_ids() from public, anon;
grant execute on function public.user_event_ids() to authenticated, service_role;

create or replace function public.can_access_event_folder(_folder text)
returns boolean language plpgsql stable security definer set search_path = public as $$
begin
  if _folder is null or _folder !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;
  return exists (select 1 from public.events where id = _folder::uuid and studio_id in (select public.user_studio_ids()));
end $$;
revoke execute on function public.can_access_event_folder(text) from public, anon;
grant execute on function public.can_access_event_folder(text) to authenticated, service_role;

-- photos
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  storage_path text not null unique,
  filename text not null,
  size_bytes bigint not null,
  content_type text not null,
  status text not null default 'processing',
  face_count integer not null default 0,
  uploaded_by uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  unique (event_id, filename, size_bytes)
);
create index photos_event_idx on public.photos (event_id, created_at desc);
grant select, insert, update, delete on public.photos to authenticated;
grant all on public.photos to service_role;
alter table public.photos enable row level security;
create policy "Team reads photos" on public.photos for select to authenticated using (event_id in (select public.user_event_ids()));
create policy "Team adds photos" on public.photos for insert to authenticated with check (event_id in (select public.user_event_ids()) and uploaded_by = (select auth.uid()));
create policy "Team updates photos" on public.photos for update to authenticated using (event_id in (select public.user_event_ids())) with check (event_id in (select public.user_event_ids()));
create policy "Team deletes photos" on public.photos for delete to authenticated using (event_id in (select public.user_event_ids()));

-- face data: write-only for the app, read only by the server
create table public.face_embeddings (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  embedding extensions.vector(128) not null,
  created_at timestamptz not null default now()
);
create index face_embeddings_event_idx on public.face_embeddings (event_id);
create index face_embeddings_photo_idx on public.face_embeddings (photo_id);
grant insert on public.face_embeddings to authenticated;
grant all on public.face_embeddings to service_role;
alter table public.face_embeddings enable row level security;
create policy "Team adds face data" on public.face_embeddings for insert to authenticated
  with check (event_id in (select public.user_event_ids())
    and exists (select 1 from public.photos p where p.id = photo_id and p.event_id = face_embeddings.event_id));

-- guests
create table public.guest_sessions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  token_hash text not null unique,
  consent_version text not null,
  consented_at timestamptz not null default now(),
  expires_at timestamptz not null,
  match_count integer not null default 0,
  download_count integer not null default 0,
  created_at timestamptz not null default now()
);
create index guest_sessions_event_idx on public.guest_sessions (event_id, created_at desc);
grant select on public.guest_sessions to authenticated;
grant all on public.guest_sessions to service_role;
alter table public.guest_sessions enable row level security;
create policy "Team reads guest activity" on public.guest_sessions for select to authenticated using (event_id in (select public.user_event_ids()));

create table public.guest_photo_matches (
  session_id uuid not null references public.guest_sessions(id) on delete cascade,
  photo_id uuid not null references public.photos(id) on delete cascade,
  distance real not null,
  primary key (session_id, photo_id)
);
create index guest_photo_matches_photo_idx on public.guest_photo_matches (photo_id);
grant all on public.guest_photo_matches to service_role;
alter table public.guest_photo_matches enable row level security;

create or replace function public.match_event_faces(_event uuid, _embedding text, _max_distance real)
returns table (photo_id uuid, distance real)
language sql stable security definer set search_path = public, extensions as $$
  select fe.photo_id, min(fe.embedding <-> _embedding::extensions.vector(128))::real as distance
  from public.face_embeddings fe
  join public.photos p on p.id = fe.photo_id and p.event_id = _event
  where fe.event_id = _event and fe.embedding <-> _embedding::extensions.vector(128) <= _max_distance
  group by fe.photo_id
  order by 2
  limit 500
$$;
revoke execute on function public.match_event_faces(uuid, text, real) from public, anon, authenticated;
grant execute on function public.match_event_faces(uuid, text, real) to service_role;

-- event statistics, filtered by each reader's own access
create view public.event_stats with (security_invoker = true) as
select e.*,
  (select count(*) from public.photos p where p.event_id = e.id)::integer as photo_count,
  (select count(*) from public.photos p where p.event_id = e.id and p.status = 'ready')::integer as processed_count,
  (select coalesce(sum(p.face_count), 0) from public.photos p where p.event_id = e.id)::integer as face_count,
  (select coalesce(sum(p.size_bytes), 0) from public.photos p where p.event_id = e.id)::bigint as storage_bytes,
  (select count(*) from public.guest_sessions g where g.event_id = e.id)::integer as guest_views,
  (select coalesce(sum(g.download_count), 0) from public.guest_sessions g where g.event_id = e.id)::integer as download_count
from public.events e;
grant select on public.event_stats to authenticated;
grant select on public.event_stats to service_role;

create or replace function public.admin_overview()
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'super_admin') then
    raise exception 'Administrator access required';
  end if;
  return json_build_object(
    'total_users', (select count(*) from auth.users),
    'total_photographers', (select count(*) from public.user_roles where role = 'photographer'),
    'total_studios', (select count(*) from public.studios),
    'total_events', (select count(*) from public.events),
    'total_photos', (select count(*) from public.photos),
    'total_storage_bytes', (select coalesce(sum(size_bytes), 0) from public.photos),
    'total_guest_sessions', (select count(*) from public.guest_sessions)
  );
end $$;
revoke execute on function public.admin_overview() from public, anon;
grant execute on function public.admin_overview() to authenticated, service_role;

-- sign-up: profile, pending invitations, role
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare linked integer;
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(left(new.raw_user_meta_data ->> 'display_name', 120), ''))
  on conflict (id) do nothing;
  update public.studio_members set user_id = new.id where lower(email) = lower(new.email) and user_id is null;
  get diagnostics linked = row_count;
  insert into public.user_roles (user_id, role)
  values (new.id, case when linked > 0 then 'event_manager'::public.app_role else 'photographer'::public.app_role end)
  on conflict do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- private photo storage
create policy "Team reads event photo files" on storage.objects for select to authenticated
  using (bucket_id = 'event-photos' and (select public.can_access_event_folder((storage.foldername(name))[1])));
create policy "Team uploads event photo files" on storage.objects for insert to authenticated
  with check (bucket_id = 'event-photos' and public.can_access_event_folder((storage.foldername(name))[1]));
create policy "Team deletes event photo files" on storage.objects for delete to authenticated
  using (bucket_id = 'event-photos' and public.can_access_event_folder((storage.foldername(name))[1]));