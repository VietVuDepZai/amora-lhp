create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  role text not null default 'customer' check (role in ('admin', 'customer')),
  status text not null default 'active' check (status in ('active', 'pending')),
  created_at timestamptz not null default now()
);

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
  ('cat-inspiration', 'Inspiration'),
  ('cat-combo', 'Combo')
on conflict (name) do nothing;

create table if not exists public.products (
  id text primary key,
  name text not null,
  slug text not null unique,
  category text not null,
  price numeric(14, 2) not null,
  compare_at_price numeric(14, 2),
  image_url text not null,
  gallery jsonb not null default '[]'::jsonb,
  description text not null default '',
  badge text not null default '',
  featured boolean not null default false,
  rating numeric(2, 1) not null default 0,
  reviews integer not null default 0,
  stock integer not null default 0,
  created_at timestamptz not null default now()
);

update public.products set category = 'Uncategorized'
where nullif(trim(category), '') is null;

insert into public.categories (name)
select distinct category from public.products
on conflict (name) do nothing;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'products_category_name_fkey'
      and conrelid = 'public.products'::regclass
  ) then
    alter table public.products
      add constraint products_category_name_fkey
      foreign key (category) references public.categories(name)
      on update cascade on delete restrict;
  end if;
end $$;

create table if not exists public.customers (
  id text primary key,
  name text not null,
  email text not null,
  phone text not null default '',
  status text not null default 'active' check (status in ('active', 'pending')),
  orders integer not null default 0,
  total_spent numeric(14, 2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  customer_id text references public.customers(id) on delete set null,
  customer_name text not null default 'Guest',
  customer_email text not null default '',
  status text not null default 'pending' check (status in ('pending', 'paid', 'fulfilled', 'refunded')),
  total numeric(14, 2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on delete set null,
  name text not null,
  quantity integer not null default 1,
  price numeric(14, 2) not null default 0
);

create table if not exists public.transactions (
  id text primary key,
  order_id text references public.orders(id) on delete set null,
  customer_name text not null,
  amount numeric(14, 2) not null default 0,
  method text not null default '',
  status text not null default 'pending' check (status in ('pending', 'succeeded', 'refunded')),
  created_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category);
create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_order_items_order_id on public.order_items(order_id);
create unique index if not exists idx_order_items_unique on public.order_items(order_id, product_id, name);
create index if not exists idx_transactions_created_at on public.transactions(created_at desc);

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

grant execute on function public.is_admin() to authenticated, service_role;

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_setting('request.jwt.claim.role', true) <> 'service_role' and new.role is distinct from old.role then
    raise exception 'Role changes require service privileges';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role
before update on public.profiles
for each row execute function public.protect_profile_role();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.transactions enable row level security;

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin" on public.profiles
  for update using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products for select using (true);

drop policy if exists "categories_public_read" on public.categories;
create policy "categories_public_read" on public.categories for select using (true);

drop policy if exists "categories_admin_write" on public.categories;
create policy "categories_admin_write" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products_admin_write" on public.products;
create policy "products_admin_write" on public.products
  for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "customers_admin_read" on public.customers;
create policy "customers_admin_read" on public.customers for select using (public.is_admin());

drop policy if exists "customers_public_insert" on public.customers;
create policy "customers_public_insert" on public.customers for insert with check (true);

drop policy if exists "customers_admin_write" on public.customers;
create policy "customers_admin_write" on public.customers
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "customers_admin_delete" on public.customers;
create policy "customers_admin_delete" on public.customers for delete using (public.is_admin());

drop policy if exists "orders_read_own_or_admin" on public.orders;
create policy "orders_read_own_or_admin" on public.orders
  for select using (public.is_admin() or customer_email = coalesce(auth.jwt() ->> 'email', ''));

drop policy if exists "orders_public_insert" on public.orders;
create policy "orders_public_insert" on public.orders for insert with check (true);

drop policy if exists "orders_admin_write" on public.orders;
create policy "orders_admin_write" on public.orders
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "orders_admin_delete" on public.orders;
create policy "orders_admin_delete" on public.orders for delete using (public.is_admin());

drop policy if exists "order_items_read_own_or_admin" on public.order_items;
create policy "order_items_read_own_or_admin" on public.order_items
  for select using (
    public.is_admin() or exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and o.customer_email = coalesce(auth.jwt() ->> 'email', '')
    )
  );

drop policy if exists "order_items_public_insert" on public.order_items;
create policy "order_items_public_insert" on public.order_items for insert with check (true);

drop policy if exists "order_items_admin_write" on public.order_items;
create policy "order_items_admin_write" on public.order_items
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "order_items_admin_delete" on public.order_items;
create policy "order_items_admin_delete" on public.order_items for delete using (public.is_admin());

drop policy if exists "transactions_admin_all" on public.transactions;
create policy "transactions_admin_all" on public.transactions
  for all using (public.is_admin()) with check (public.is_admin());

alter table public.products alter column price type numeric(14, 2);
alter table public.products alter column compare_at_price type numeric(14, 2);
alter table public.customers alter column total_spent type numeric(14, 2);
alter table public.orders alter column total type numeric(14, 2);
alter table public.order_items alter column price type numeric(14, 2);
alter table public.transactions alter column amount type numeric(14, 2);

revoke all privileges on schema public from anon, authenticated;
grant usage on schema public to anon, authenticated, service_role;
revoke all privileges on all tables in schema public from public, anon, authenticated;
revoke all privileges on all sequences in schema public from public, anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant select on public.products, public.categories to anon, authenticated;
grant select on public.profiles to authenticated;
grant execute on function public.is_admin() to authenticated;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter default privileges in schema public revoke all privileges on tables from public, anon, authenticated;
alter default privileges in schema public revoke all privileges on sequences from public, anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges in schema public grant all privileges on tables to service_role;
alter default privileges in schema public grant all privileges on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;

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

revoke all on table public.admin_accounts_vw from public, anon, authenticated;
grant select on table public.admin_accounts_vw to service_role;

notify pgrst, 'reload schema';
