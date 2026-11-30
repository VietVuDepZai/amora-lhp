create extension if not exists pgcrypto;

do $$
declare
  admin_id uuid := '00000000-0000-4000-8000-000000000010';
begin
  if not exists (select 1 from auth.users where email = 'vuviet.thd@gmail.com') then
    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      confirmation_token,
      recovery_token,
      email_change_token_new,
      email_change,
      email_change_token_current,
      phone,
      phone_change,
      phone_change_token,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      is_super_admin
    ) values (
      '00000000-0000-0000-0000-000000000000',
      admin_id,
      'authenticated',
      'authenticated',
      'vuviet.thd@gmail.com',
      extensions.crypt('Mrvu@12345', extensions.gen_salt('bf')),
      now(),
      '', '', '', '', '', '', '', '',
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('full_name', 'trviet'),
      now(),
      now(),
      false
    );
  else
    update auth.users
    set encrypted_password = extensions.crypt('Mrvu@12345', extensions.gen_salt('bf')),
        email_confirmed_at = coalesce(email_confirmed_at, now()),
        raw_app_meta_data = '{"provider":"email","providers":["email"]}'::jsonb,
        raw_user_meta_data = jsonb_build_object('full_name', 'trviet'),
        updated_at = now()
    where email = 'vuviet.thd@gmail.com';

    select id into admin_id
    from auth.users
    where email = 'vuviet.thd@gmail.com';
  end if;

  if not exists (
    select 1
    from auth.identities
    where user_id = admin_id
      and provider = 'email'
  ) then
    insert into auth.identities (
      id,
      user_id,
      identity_data,
      provider,
      provider_id,
      created_at,
      updated_at
    ) values (
      admin_id,
      admin_id,
      jsonb_build_object('sub', admin_id::text, 'email', 'vuviet.thd@gmail.com', 'email_verified', true),
      'email',
      admin_id::text,
      now(),
      now()
    );
  end if;

  insert into public.profiles (
    id,
    full_name,
    role,
    status
  ) values (
    admin_id,
    'trviet',
    'admin',
    'active'
  )
  on conflict (id) do update
  set full_name = excluded.full_name,
      role = 'admin',
      status = 'active';
end $$;
