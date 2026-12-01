create table public.pending_role_grants (
  email text primary key,
  role public.app_role not null,
  created_at timestamptz not null default now()
);
grant all on public.pending_role_grants to service_role;
alter table public.pending_role_grants enable row level security;

insert into public.pending_role_grants (email, role) values ('ashuytbr@gmail.com', 'super_admin');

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
  insert into public.user_roles (user_id, role)
  select new.id, g.role from public.pending_role_grants g where g.email = lower(new.email)
  on conflict do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;