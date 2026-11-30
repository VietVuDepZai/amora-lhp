-- Restore authenticated profile reads while keeping row-level security enabled.
-- Users can read their own profile; admins can read profiles through the existing policy.
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant execute on function public.is_admin() to authenticated;

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

notify pgrst, 'reload schema';
