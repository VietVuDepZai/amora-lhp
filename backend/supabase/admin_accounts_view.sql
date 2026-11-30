create or replace view public.admin_accounts_vw as
select
  u.id,
  u.email,
  coalesce(nullif(p.full_name, ''), nullif(u.raw_user_meta_data ->> 'full_name', ''), u.email) as name,
  coalesce(p.role, 'customer') as role,
  coalesce(p.status, 'active') as status,
  coalesce(p.created_at, u.created_at) as created_at
from auth.users u
left join public.profiles p on p.id = u.id;

grant usage on schema public to service_role;
revoke all on table public.admin_accounts_vw from public, anon, authenticated;
grant select on table public.admin_accounts_vw to service_role;

notify pgrst, 'reload schema';
