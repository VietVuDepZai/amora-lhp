alter table public.store_settings
  add column if not exists facebook_url text not null default '',
  add column if not exists instagram_url text not null default '';

insert into public.categories (name)
values ('Combo')
on conflict (name) do nothing;

drop function if exists public.create_store_order(text, text, text, text, text, jsonb, text);

create function public.create_store_order(
  p_customer_name text,
  p_customer_email text,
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
  v_email text := lower(trim(coalesce(p_customer_email, '')));
  v_phone text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
begin
  if length(trim(coalesce(p_customer_name, ''))) < 2 or length(p_customer_name) > 120 then
    raise exception using errcode = '22023', message = 'INVALID_CUSTOMER_NAME';
  end if;
  if length(v_email) > 254 or (v_email <> '' and v_email !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$') then
    raise exception using errcode = '22023', message = 'INVALID_CUSTOMER_EMAIL';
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
        email = case when v_email <> '' then v_email else email end,
        phone = v_phone,
        orders = orders + 1,
        total_spent = total_spent + v_total
    where id = v_customer.id
    returning * into v_customer;
  else
    insert into public.customers (id, name, email, phone, orders, total_spent)
    values ('c-' || replace(gen_random_uuid()::text, '-', ''), trim(p_customer_name), v_email, v_phone, 1, v_total)
    returning * into v_customer;
  end if;

  v_order_id := 'CW-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
  insert into public.orders (
    id, customer_id, customer_name, customer_email, customer_phone, shipping_address,
    shipping_place_id, order_note, tracking_token_hash, status, total, delivery_status,
    delivery_updated_at
  ) values (
    v_order_id, v_customer.id, trim(p_customer_name), v_email, v_phone, trim(p_address),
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

revoke all on function public.create_store_order(text, text, text, text, text, text, jsonb, text)
  from public, anon, authenticated;
grant execute on function public.create_store_order(text, text, text, text, text, text, jsonb, text)
  to service_role;

notify pgrst, 'reload schema';
