-- 0002_rls.sql
-- Owner-only writes, public reads of published content, nothing else.
-- Safe to paste twice: every policy is dropped by name first.

alter table public.profiles enable row level security;
alter table public.business_profile enable row level security;
alter table public.rate_cards enable row level security;
alter table public.vehicles enable row level security;
alter table public.services enable row level security;
alter table public.media enable row level security;
alter table public.quotes enable row level security;
alter table public.shipments enable row level security;
alter table public.goods_incidents enable row level security;
alter table public.content_audit enable row level security;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'owner'
  );
$$;

revoke all on function public.is_owner() from public;
grant execute on function public.is_owner() to authenticated, anon;

-- profiles: a user sees their own row, the owner sees all, only the owner writes.
drop policy if exists "read own profile" on public.profiles;
create policy "read own profile" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_owner());

drop policy if exists "owner writes profiles" on public.profiles;
create policy "owner writes profiles" on public.profiles
  for all to authenticated
  using (public.is_owner())
  with check (public.is_owner());

-- business_profile
drop policy if exists "read published profile" on public.business_profile;
create policy "read published profile" on public.business_profile
  for select using (published = true);

drop policy if exists "owner reads profile" on public.business_profile;
create policy "owner reads profile" on public.business_profile
  for select to authenticated using (public.is_owner());

drop policy if exists "owner writes profile" on public.business_profile;
create policy "owner writes profile" on public.business_profile
  for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- rate_cards
drop policy if exists "read active rates" on public.rate_cards;
create policy "read active rates" on public.rate_cards
  for select using (active = true);

drop policy if exists "owner writes rates" on public.rate_cards;
create policy "owner writes rates" on public.rate_cards
  for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- vehicles
drop policy if exists "read published vehicles" on public.vehicles;
create policy "read published vehicles" on public.vehicles
  for select using (published = true and active = true);

drop policy if exists "owner reads vehicles" on public.vehicles;
create policy "owner reads vehicles" on public.vehicles
  for select to authenticated using (public.is_owner());

drop policy if exists "owner writes vehicles" on public.vehicles;
create policy "owner writes vehicles" on public.vehicles
  for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- services
drop policy if exists "read published services" on public.services;
create policy "read published services" on public.services
  for select using (published = true);

drop policy if exists "owner writes services" on public.services;
create policy "owner writes services" on public.services
  for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- media
drop policy if exists "read public media" on public.media;
create policy "read public media" on public.media
  for select using (published = true and publicly_visible = true and deleted_at is null);

drop policy if exists "owner writes media" on public.media;
create policy "owner writes media" on public.media
  for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- quotes: written by the API only, read by the owner only. No anonymous select.
drop policy if exists "owner reads quotes" on public.quotes;
create policy "owner reads quotes" on public.quotes
  for select to authenticated using (public.is_owner());

drop policy if exists "owner writes quotes" on public.quotes;
create policy "owner writes quotes" on public.quotes
  for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- shipments
drop policy if exists "owner reads shipments" on public.shipments;
create policy "owner reads shipments" on public.shipments
  for select to authenticated using (public.is_owner());

drop policy if exists "owner writes shipments" on public.shipments;
create policy "owner writes shipments" on public.shipments
  for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- public tracking reads one row through the API, using published fields only.
-- No anonymous policy here on purpose: the API projects the safe columns.

drop policy if exists "owner reads incidents" on public.goods_incidents;
create policy "owner reads incidents" on public.goods_incidents
  for select to authenticated using (public.is_owner());

drop policy if exists "owner writes incidents" on public.goods_incidents;
create policy "owner writes incidents" on public.goods_incidents
  for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

drop policy if exists "owner reads audit" on public.content_audit;
create policy "owner reads audit" on public.content_audit
  for select to authenticated using (public.is_owner());

drop policy if exists "owner writes audit" on public.content_audit;
create policy "owner writes audit" on public.content_audit
  for insert to authenticated with check (public.is_owner());

-- Storage: one bucket, public prefix readable, private prefix owner only.
-- storage.objects is owned by supabase_storage_admin, but Supabase grants postgres
-- the right to create and drop policies on it, so this works in the SQL editor.
-- Do not add `alter table storage.objects ...`: that is refused with 42501.
insert into storage.buckets (id, name, public)
values ('business-media', 'business-media', false)
on conflict (id) do nothing;

drop policy if exists "read public prefix" on storage.objects;
create policy "read public prefix" on storage.objects
  for select using (
    bucket_id = 'business-media'
    and (storage.foldername(name))[1] = 'public'
  );

drop policy if exists "owner reads all media" on storage.objects;
create policy "owner reads all media" on storage.objects
  for select to authenticated using (
    bucket_id = 'business-media' and public.is_owner()
  );

drop policy if exists "owner writes media objects" on storage.objects;
create policy "owner writes media objects" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'business-media' and public.is_owner()
  );

drop policy if exists "owner updates media objects" on storage.objects;
create policy "owner updates media objects" on storage.objects
  for update to authenticated using (
    bucket_id = 'business-media' and public.is_owner()
  );

drop policy if exists "owner deletes media objects" on storage.objects;
create policy "owner deletes media objects" on storage.objects
  for delete to authenticated using (
    bucket_id = 'business-media' and public.is_owner()
  );
