alter table public.profiles
  drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('admin', 'staff', 'customer'));

alter table public.orders
  add column if not exists customer_phone text not null default '',
  add column if not exists shipping_address text not null default '',
  add column if not exists shipping_place_id text not null default '',
  add column if not exists order_note text not null default '',
  add column if not exists tracking_token_hash text,
  add column if not exists delivery_status text not null default 'waiting',
  add column if not exists assigned_to uuid references public.profiles(id) on delete set null,
  add column if not exists assigned_name text not null default '',
  add column if not exists estimated_delivery_at timestamptz,
  add column if not exists delivery_updated_at timestamptz;

alter table public.orders
  drop constraint if exists orders_delivery_status_check;
alter table public.orders
  add constraint orders_delivery_status_check
  check (delivery_status in ('waiting', 'accepted', 'scheduled', 'in_transit', 'arrived', 'delivered'));

create unique index if not exists idx_orders_tracking_token_hash
  on public.orders(tracking_token_hash)
  where tracking_token_hash is not null;

create index if not exists idx_orders_delivery_status_created_at
  on public.orders(delivery_status, created_at desc);

create index if not exists idx_orders_assigned_to
  on public.orders(assigned_to)
  where assigned_to is not null;

create table if not exists public.delivery_events (
  id uuid primary key default gen_random_uuid(),
  order_id text not null references public.orders(id) on delete cascade,
  delivery_status text not null check (delivery_status in ('waiting', 'accepted', 'scheduled', 'in_transit', 'arrived', 'delivered')),
  estimated_delivery_at timestamptz,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_delivery_events_order_created_at
  on public.delivery_events(order_id, created_at);

create table if not exists public.store_settings (
  id text primary key check (id = 'storefront'),
  brand_name text not null default 'Zenvora',
  primary_color text not null default '#17794f' check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  logo_url text not null default '',
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);

insert into public.store_settings (id, brand_name, primary_color)
values ('storefront', 'Zenvora', '#17794f')
on conflict (id) do nothing;

alter table public.delivery_events enable row level security;
alter table public.store_settings enable row level security;

revoke all privileges on public.delivery_events, public.store_settings from public, anon, authenticated;
grant all privileges on public.delivery_events, public.store_settings to service_role;

create or replace function public.create_store_order(
  p_customer_name text,
  p_phone text,
  p_address text,
  p_place_id text,
  p_note text,
  p_items jsonb,
  p_tracking_token_hash text
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer public.customers%rowtype;
  v_product public.products%rowtype;
  v_order public.orders%rowtype;
  v_item jsonb;
  v_order_id text;
  v_product_id text;
  v_quantity integer;
  v_price numeric(14, 2);
  v_total numeric(14, 2) := 0;
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
begin
  if length(trim(coalesce(p_customer_name, ''))) < 2 or length(p_customer_name) > 120 then
    raise exception using errcode = '22023', message = 'INVALID_CUSTOMER_NAME';
  end if;
  if v_phone !~ '^[0-9]{9,15}$' then
    raise exception using errcode = '22023', message = 'INVALID_CUSTOMER_PHONE';
  end if;
  if length(trim(coalesce(p_address, ''))) < 5 or length(p_address) > 500 then
    raise exception using errcode = '22023', message = 'INVALID_SHIPPING_ADDRESS';
  end if;
  if length(coalesce(p_note, '')) > 1000 then
    raise exception using errcode = '22023', message = 'INVALID_ORDER_NOTE';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 50 then
    raise exception using errcode = '22023', message = 'INVALID_ORDER_ITEMS';
  end if;
  if p_tracking_token_hash !~ '^[0-9a-f]{64}$' then
    raise exception using errcode = '22023', message = 'INVALID_TRACKING_TOKEN';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_items) as item(value)
    group by item.value ->> 'product_id'
    having count(*) > 1
  ) then
    raise exception using errcode = '22023', message = 'DUPLICATE_ORDER_ITEMS';
  end if;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_product_id := nullif(trim(v_item ->> 'product_id'), '');
    begin
      v_quantity := (v_item ->> 'quantity')::integer;
    exception when others then
      raise exception using errcode = '22023', message = 'INVALID_ORDER_QUANTITY';
    end;
    if v_product_id is null or v_quantity is null or v_quantity < 1 or v_quantity > 99 then
      raise exception using errcode = '22023', message = 'INVALID_ORDER_ITEM';
    end if;

    select * into v_product
    from public.products
    where id = v_product_id
    for share;
    if not found then
      raise exception using errcode = '22023', message = 'PRODUCT_NOT_FOUND';
    end if;

    v_price := round(case
      when v_product.price > 0 and v_product.price < 1000 then v_product.price * 25000
      else v_product.price
    end);
    v_total := v_total + v_price * v_quantity;
  end loop;

  perform pg_advisory_xact_lock(hashtextextended(v_phone, 0));
  select * into v_customer
  from public.customers
  where regexp_replace(coalesce(phone, ''), '[^0-9]', '', 'g') = v_phone
  order by created_at
  limit 1
  for update;

  if found then
    update public.customers
    set name = trim(p_customer_name),
        phone = v_phone,
        orders = orders + 1,
        total_spent = total_spent + v_total
    where id = v_customer.id
    returning * into v_customer;
  else
    insert into public.customers (id, name, email, phone, orders, total_spent)
    values ('c-' || replace(gen_random_uuid()::text, '-', ''), trim(p_customer_name), '', v_phone, 1, v_total)
    returning * into v_customer;
  end if;

  v_order_id := 'CW-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
  insert into public.orders (
    id, customer_id, customer_name, customer_email, customer_phone, shipping_address,
    shipping_place_id, order_note, tracking_token_hash, status, total, delivery_status,
    delivery_updated_at
  ) values (
    v_order_id, v_customer.id, trim(p_customer_name), '', v_phone, trim(p_address),
    coalesce(p_place_id, ''), trim(coalesce(p_note, '')), p_tracking_token_hash,
    'pending', v_total, 'waiting', now()
  )
  returning * into v_order;

  for v_item in select value from jsonb_array_elements(p_items)
  loop
    v_product_id := trim(v_item ->> 'product_id');
    v_quantity := (v_item ->> 'quantity')::integer;
    select * into v_product from public.products where id = v_product_id;
    v_price := round(case
      when v_product.price > 0 and v_product.price < 1000 then v_product.price * 25000
      else v_product.price
    end);
    insert into public.order_items (order_id, product_id, name, quantity, price)
    values (v_order_id, v_product.id, v_product.name, v_quantity, v_price);
  end loop;

  insert into public.delivery_events (order_id, delivery_status, actor_name)
  values (v_order_id, 'waiting', 'Hệ thống');

  return v_order;
end;
$$;

create or replace function public.claim_store_order(
  p_order_id text,
  p_actor_id uuid,
  p_actor_name text
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  update public.orders
  set assigned_to = p_actor_id,
      assigned_name = left(trim(coalesce(p_actor_name, 'Nhân viên')), 120),
      delivery_status = 'accepted',
      delivery_updated_at = now()
  where id = p_order_id
    and assigned_to is null
    and delivery_status = 'waiting'
    and status <> 'refunded'
  returning * into v_order;

  if not found then
    raise exception using errcode = 'P0001', message = 'ORDER_ALREADY_CLAIMED_OR_UNAVAILABLE';
  end if;

  insert into public.delivery_events (order_id, delivery_status, actor_id, actor_name)
  values (v_order.id, 'accepted', p_actor_id, left(trim(coalesce(p_actor_name, 'Nhân viên')), 120));

  return v_order;
end;
$$;

create or replace function public.create_manual_store_order(
  p_order_id text,
  p_customer_name text,
  p_customer_email text,
  p_phone text,
  p_address text,
  p_note text,
  p_total numeric,
  p_status text
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  if length(trim(coalesce(p_order_id, ''))) < 3 or length(p_order_id) > 80 then
    raise exception using errcode = '22023', message = 'INVALID_ORDER_ID';
  end if;
  if length(trim(coalesce(p_customer_name, ''))) < 2 or length(p_customer_name) > 120 then
    raise exception using errcode = '22023', message = 'INVALID_CUSTOMER_NAME';
  end if;
  if coalesce(p_total, -1) < 0 or p_total > 999999999999 then
    raise exception using errcode = '22023', message = 'INVALID_ORDER_TOTAL';
  end if;
  if p_status not in ('pending', 'paid', 'fulfilled', 'refunded') then
    raise exception using errcode = '22023', message = 'INVALID_ORDER_STATUS';
  end if;
  if length(coalesce(p_phone, '')) > 20 or length(coalesce(p_address, '')) > 500 or length(coalesce(p_note, '')) > 1000 then
    raise exception using errcode = '22023', message = 'INVALID_ORDER_CONTACT';
  end if;

  insert into public.orders (
    id, customer_name, customer_email, customer_phone, shipping_address, order_note,
    total, status, delivery_status, delivery_updated_at
  ) values (
    trim(p_order_id), trim(p_customer_name), trim(coalesce(p_customer_email, '')),
    coalesce(p_phone, ''), coalesce(p_address, ''), coalesce(p_note, ''),
    p_total, p_status, 'waiting', now()
  )
  returning * into v_order;

  insert into public.delivery_events (order_id, delivery_status, actor_name)
  values (v_order.id, 'waiting', 'Hệ thống');

  return v_order;
end;
$$;

create or replace function public.update_store_delivery(
  p_order_id text,
  p_new_status text,
  p_estimated_delivery_at timestamptz,
  p_actor_id uuid,
  p_actor_name text,
  p_is_admin boolean default false
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_valid boolean := false;
begin
  select * into v_order
  from public.orders
  where id = p_order_id
  for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'ORDER_NOT_FOUND';
  end if;
  if v_order.status = 'refunded' then
    raise exception using errcode = 'P0001', message = 'INVALID_DELIVERY_TRANSITION';
  end if;
  if not p_is_admin and v_order.assigned_to is distinct from p_actor_id then
    raise exception using errcode = '42501', message = 'ORDER_NOT_ASSIGNED_TO_ACTOR';
  end if;

  v_valid := (v_order.delivery_status = 'accepted' and p_new_status = 'scheduled')
    or (v_order.delivery_status = 'scheduled' and p_new_status in ('scheduled', 'in_transit'))
    or (v_order.delivery_status = 'in_transit' and p_new_status = 'arrived')
    or (v_order.delivery_status = 'arrived' and p_new_status = 'delivered');
  if not v_valid then
    raise exception using errcode = 'P0001', message = 'INVALID_DELIVERY_TRANSITION';
  end if;
  if p_new_status = 'scheduled' and (
    p_estimated_delivery_at is null or p_estimated_delivery_at <= now()
  ) then
    raise exception using errcode = '22023', message = 'INVALID_DELIVERY_ETA';
  end if;

  update public.orders
  set delivery_status = p_new_status,
      estimated_delivery_at = case
        when p_new_status = 'scheduled' then p_estimated_delivery_at
        else estimated_delivery_at
      end,
      delivery_updated_at = now()
  where id = p_order_id
  returning * into v_order;

  insert into public.delivery_events (
    order_id, delivery_status, estimated_delivery_at, actor_id, actor_name
  ) values (
    v_order.id, v_order.delivery_status, v_order.estimated_delivery_at, p_actor_id,
    left(trim(coalesce(p_actor_name, 'Nhân viên')), 120)
  );

  return v_order;
end;
$$;

revoke all on function public.create_store_order(text, text, text, text, text, jsonb, text) from public, anon, authenticated;
revoke all on function public.create_manual_store_order(text, text, text, text, text, text, numeric, text) from public, anon, authenticated;
revoke all on function public.claim_store_order(text, uuid, text) from public, anon, authenticated;
revoke all on function public.update_store_delivery(text, text, timestamptz, uuid, text, boolean) from public, anon, authenticated;
grant execute on function public.create_store_order(text, text, text, text, text, jsonb, text) to service_role;
grant execute on function public.create_manual_store_order(text, text, text, text, text, text, numeric, text) to service_role;
grant execute on function public.claim_store_order(text, uuid, text) to service_role;
grant execute on function public.update_store_delivery(text, text, timestamptz, uuid, text, boolean) to service_role;

notify pgrst, 'reload schema';
