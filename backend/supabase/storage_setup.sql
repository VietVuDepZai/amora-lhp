-- Creates the public product image bucket. Upload/delete requests are handled server-side
-- with SUPABASE_SERVICE_ROLE_KEY; public clients can only read the resulting image URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'zenvora-products',
  'zenvora-products',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
