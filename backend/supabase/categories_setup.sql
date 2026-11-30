-- Categories migration for an existing database.
-- Run after the base schema has created public.products and public.is_admin().
begin;

create extension if not exists pgcrypto;

create table if not exists public.categories (
  id text primary key default ('cat-' || gen_random_uuid()::text),
  name text not null unique,
  created_at timestamptz not null default now()
);

insert into public.categories (id, name) values
  ('cat-ui-kits', 'UI Kits'),
  ('cat-mockups', 'Mockups'),
  ('cat-icons', 'Icons'),
  ('cat-type', 'Type'),
  ('cat-inspiration', 'Inspiration')
on conflict (name) do nothing;

update public.products
set category = 'Uncategorized'
where nullif(trim(category), '') is null;

insert into public.categories (name)
select distinct category
from public.products
where category is not null
on conflict (name) do nothing;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'products_category_name_fkey'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_category_name_fkey
      foreign key (category) references public.categories(name)
      on update cascade on delete restrict;
  end if;
end $$;

alter table public.categories enable row level security;

drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories
  for select using (true);

drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

grant usage on schema public to anon, authenticated, service_role;
revoke all privileges on public.categories from public, anon, authenticated;
grant select on public.categories to anon, authenticated;
grant all privileges on public.categories to service_role;
grant execute on function public.is_admin() to authenticated;

commit;
notify pgrst, 'reload schema';
