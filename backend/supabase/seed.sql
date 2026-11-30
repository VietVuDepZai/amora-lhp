do $$
declare
  u record;
begin
  for u in
    select * from (values
      ('00000000-0000-4000-8000-000000000001'::uuid, 'admin@demo.com', 'admin123', 'Demo Admin'),
      ('00000000-0000-4000-8000-000000000002'::uuid, 'ava@northstudio.co', 'demo123', 'Ava Thompson'),
      ('00000000-0000-4000-8000-000000000003'::uuid, 'noah@fieldnotes.io', 'demo123', 'Noah Vermeer'),
      ('00000000-0000-4000-8000-000000000004'::uuid, 'mia@studioaxis.com', 'demo123', 'Mia Chen'),
      ('00000000-0000-4000-8000-000000000005'::uuid, 'leo@papercut.pt', 'demo123', 'Leo Martins'),
      ('00000000-0000-4000-8000-000000000006'::uuid, 'iris@madebylens.co', 'demo123', 'Iris Okafor')
    ) as v(id, email, password, name)
  loop
    if not exists (select 1 from auth.users where email = u.email) then
      insert into auth.users (
        instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        confirmation_token, recovery_token, email_change_token_new, email_change,
        email_change_token_current, phone, phone_change, phone_change_token,
        raw_app_meta_data, raw_user_meta_data, created_at, updated_at, is_super_admin
      ) values (
        '00000000-0000-0000-0000-000000000000',
        u.id,
        'authenticated',
        'authenticated',
        u.email,
        extensions.crypt(u.password, extensions.gen_salt('bf')),
        now(),
        '', '', '', '', '', '', '', '',
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('full_name', u.name),
        now(),
        now(),
        false
      );
    end if;

    if not exists (select 1 from auth.identities where user_id = u.id and provider = 'email') then
      insert into auth.identities (id, user_id, identity_data, provider, provider_id, created_at, updated_at)
      values (
        u.id,
        u.id,
        jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true, 'phone_verified', false),
        'email',
        u.id::text,
        now(),
        now()
      );
    end if;
  end loop;
end $$;

insert into public.profiles (id, full_name, role, status) values
  ('00000000-0000-4000-8000-000000000001', 'Demo Admin', 'admin', 'active'),
  ('00000000-0000-4000-8000-000000000002', 'Ava Thompson', 'customer', 'active'),
  ('00000000-0000-4000-8000-000000000003', 'Noah Vermeer', 'customer', 'active'),
  ('00000000-0000-4000-8000-000000000004', 'Mia Chen', 'customer', 'active'),
  ('00000000-0000-4000-8000-000000000005', 'Leo Martins', 'customer', 'active'),
  ('00000000-0000-4000-8000-000000000006', 'Iris Okafor', 'customer', 'active')
on conflict (id) do update set full_name = excluded.full_name, role = excluded.role, status = excluded.status;

with seeds(id, seed, name, slug, category, price, compare_at_price, description, badge, featured, rating, reviews, stock, created_at) as (
  values
    ('p-01', 'craftwork-atlas', 'Atlas UI Kit', 'atlas-ui-kit', 'UI Kits', 49::numeric, 69::numeric, 'A precise component library for product teams who care about the details. 180 responsive layers, typed tokens, and documented variants.', 'Bestseller', true, 4.9::numeric, 312, 128, '2026-01-12T09:00:00Z'::timestamptz),
    ('p-02', 'craftwork-monograph', 'Monograph Mockups', 'monograph-mockups', 'Mockups', 29, 39, 'Twelve editorial device scenes with clean shadows and editable screens, built for showcasing digital work with restraint.', 'New', true, 4.8, 186, 94, '2026-02-03T11:30:00Z'),
    ('p-03', 'craftwork-gridline', 'Gridline Icons', 'gridline-icons', 'Icons', 19, null::numeric, 'A 320-icon geometric set on a 24px grid. Two stroke weights, pixel-aligned corners, and consistent optical balance.', '', true, 4.7, 244, 210, '2026-01-28T15:20:00Z'),
    ('p-04', 'craftwork-editorial', 'Editorial Type Pair', 'editorial-type-pair', 'Type', 39, 49, 'A humanist display and text pairing with tight editorial spacing, multilingual glyphs, and variable weights.', 'Pro', false, 4.9, 98, 76, '2026-03-11T08:10:00Z'),
    ('p-05', 'craftwork-notebook', 'Notebook System', 'notebook-system', 'UI Kits', 59, null::numeric, 'A calm dashboard system with data-dense tables, filter patterns, and a complete light and dark component set.', '', true, 4.6, 157, 61, '2026-02-19T10:45:00Z'),
    ('p-06', 'craftwork-studio', 'Studio Scene Mocks', 'studio-scene-mocks', 'Mockups', 35, 45, 'Soft studio compositions for brand presentations: paper, glass, and hardware arranged with gallery-quiet balance.', 'Bestseller', true, 4.8, 203, 88, '2026-01-06T13:05:00Z'),
    ('p-07', 'craftwork-signal', 'Signal Icon Set', 'signal-icon-set', 'Icons', 24, null::numeric, 'Interface essentials with rounded terminals and generous apertures, tuned for small sizes and dense navigation.', '', false, 4.5, 121, 164, '2026-03-02T16:40:00Z'),
    ('p-08', 'craftwork-formwork', 'Formwork Components', 'formwork-components', 'UI Kits', 45, 55, 'Forms, validation states, and checkout flows assembled into a practical library for high-converting interfaces.', 'Pro', false, 4.7, 89, 73, '2026-02-24T07:55:00Z'),
    ('p-09', 'craftwork-posters', 'Poster Studies', 'poster-studies', 'Inspiration', 15, null::numeric, 'A reference archive of 60 typographic posters, color studies, and grid experiments with annotated breakdowns.', '', false, 4.4, 67, 240, '2026-03-18T12:15:00Z'),
    ('p-10', 'craftwork-chrome', 'Chrome Frame Kit', 'chrome-frame-kit', 'Mockups', 32, null::numeric, 'Thin browser frames and floating windows for clean product shots, with editable chrome and transparent exports.', 'New', false, 4.6, 112, 135, '2026-03-25T09:35:00Z')
)
insert into public.products (id, name, slug, category, price, compare_at_price, image_url, gallery, description, badge, featured, rating, reviews, stock, created_at)
select
  id, name, slug, category, price, compare_at_price,
  'https://picsum.photos/seed/' || seed || '/800/800',
  jsonb_build_array(
    'https://picsum.photos/seed/' || seed || '/800/800',
    'https://picsum.photos/seed/' || seed || '-2/800/800',
    'https://picsum.photos/seed/' || seed || '-3/800/800',
    'https://picsum.photos/seed/' || seed || '-4/800/800'
  ),
  description, badge, featured, rating, reviews, stock, created_at
from seeds
on conflict (id) do nothing;

insert into public.customers (id, name, email, phone, status, orders, total_spent, created_at) values
  ('c-01', 'Ava Thompson', 'ava@northstudio.co', '+1 415 555 0142', 'active', 3, 587, now() - interval '330 days'),
  ('c-02', 'Noah Vermeer', 'noah@fieldnotes.io', '+31 20 555 0118', 'active', 2, 318, now() - interval '300 days'),
  ('c-03', 'Mia Chen', 'mia@studioaxis.com', '+1 646 555 0193', 'active', 4, 742, now() - interval '210 days'),
  ('c-04', 'Leo Martins', 'leo@papercut.pt', '+351 21 555 0176', 'pending', 1, 29, now() - interval '45 days'),
  ('c-05', 'Iris Okafor', 'iris@madebylens.co', '+44 20 555 0129', 'active', 2, 198, now() - interval '6 days')
on conflict (id) do nothing;

insert into public.orders (id, customer_id, customer_name, customer_email, status, total, created_at) values
  ('CW-1048', 'c-01', 'Ava Thompson', 'ava@northstudio.co', 'paid', 157, now() - interval '1 day'),
  ('CW-1047', 'c-03', 'Mia Chen', 'mia@studioaxis.com', 'fulfilled', 242, now() - interval '2 days'),
  ('CW-1046', 'c-02', 'Noah Vermeer', 'noah@fieldnotes.io', 'pending', 68, now() - interval '4 days'),
  ('CW-1045', 'c-05', 'Iris Okafor', 'iris@madebylens.co', 'paid', 95, now() - interval '8 days'),
  ('CW-1044', 'c-04', 'Leo Martins', 'leo@papercut.pt', 'refunded', 29, now() - interval '16 days'),
  ('CW-1043', 'c-03', 'Mia Chen', 'mia@studioaxis.com', 'paid', 184, now() - interval '25 days'),
  ('CW-1042', 'c-01', 'Ava Thompson', 'ava@northstudio.co', 'fulfilled', 215, now() - interval '35 days'),
  ('CW-1041', 'c-02', 'Noah Vermeer', 'noah@fieldnotes.io', 'paid', 64, now() - interval '50 days')
on conflict (id) do nothing;

insert into public.order_items (order_id, product_id, name, quantity, price) values
  ('CW-1048', 'p-01', 'Atlas UI Kit', 1, 49),
  ('CW-1048', 'p-06', 'Studio Scene Mocks', 3, 36),
  ('CW-1047', 'p-05', 'Notebook System', 2, 59),
  ('CW-1047', 'p-04', 'Editorial Type Pair', 3, 41.33),
  ('CW-1046', 'p-02', 'Monograph Mockups', 1, 29),
  ('CW-1046', 'p-03', 'Gridline Icons', 2, 19.5),
  ('CW-1045', 'p-10', 'Chrome Frame Kit', 1, 32),
  ('CW-1045', 'p-08', 'Formwork Components', 1, 45),
  ('CW-1045', 'p-09', 'Poster Studies', 1, 18),
  ('CW-1044', 'p-02', 'Monograph Mockups', 1, 29),
  ('CW-1043', 'p-01', 'Atlas UI Kit', 2, 49),
  ('CW-1043', 'p-07', 'Signal Icon Set', 3, 28.67),
  ('CW-1042', 'p-05', 'Notebook System', 1, 59),
  ('CW-1042', 'p-06', 'Studio Scene Mocks', 4, 39),
  ('CW-1041', 'p-03', 'Gridline Icons', 1, 19),
  ('CW-1041', 'p-09', 'Poster Studies', 3, 15)
on conflict (order_id, product_id, name) do nothing;

insert into public.transactions (id, order_id, customer_name, amount, method, status, created_at) values
  ('txn-01', 'CW-1048', 'Ava Thompson', 157, 'Visa •••• 4242', 'succeeded', now() - interval '1 day' + interval '1 hour'),
  ('txn-02', 'CW-1047', 'Mia Chen', 242, 'Mastercard •••• 5801', 'succeeded', now() - interval '2 days' + interval '1 hour'),
  ('txn-03', 'CW-1046', 'Noah Vermeer', 68, 'Visa •••• 1904', 'pending', now() - interval '4 days' + interval '1 hour'),
  ('txn-04', 'CW-1045', 'Iris Okafor', 95, 'Amex •••• 1007', 'succeeded', now() - interval '8 days' + interval '1 hour'),
  ('txn-05', 'CW-1044', 'Leo Martins', 29, 'Visa •••• 7621', 'refunded', now() - interval '16 days' + interval '1 hour'),
  ('txn-06', 'CW-1043', 'Mia Chen', 184, 'Mastercard •••• 5801', 'succeeded', now() - interval '25 days' + interval '1 hour'),
  ('txn-07', 'CW-1042', 'Ava Thompson', 215, 'Visa •••• 4242', 'succeeded', now() - interval '35 days' + interval '1 hour'),
  ('txn-08', 'CW-1041', 'Noah Vermeer', 64, 'Visa •••• 1904', 'succeeded', now() - interval '50 days' + interval '1 hour'),
  ('txn-09', null, 'Iris Okafor', 103, 'Amex •••• 1007', 'succeeded', now() - interval '70 days' + interval '1 hour'),
  ('txn-10', null, 'Leo Martins', 19, 'Visa •••• 7621', 'pending', now() - interval '85 days' + interval '1 hour')
on conflict (id) do nothing;

do $$
begin
  update public.products
  set price = round(price * 25000, 0),
      compare_at_price = case when compare_at_price is null then null else round(compare_at_price * 25000, 0) end
  where price > 0 and price < 1000;

  update public.customers
  set total_spent = round(total_spent * 25000, 0)
  where total_spent > 0 and total_spent < 1000;

  update public.orders
  set total = round(total * 25000, 0)
  where total > 0 and total < 1000;

  update public.order_items
  set price = round(price * 25000, 0)
  where price > 0 and price < 1000;

  update public.transactions
  set amount = round(amount * 25000, 0)
  where amount > 0 and amount < 1000;
end $$;

notify pgrst, 'reload schema';
