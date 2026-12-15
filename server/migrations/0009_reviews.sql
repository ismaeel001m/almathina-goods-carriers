-- 0009_reviews.sql
-- One customer review per delivered booking. The public review page writes
-- through the API (service role); the owner reads them in the console.

create table if not exists public.reviews (
  id text primary key,
  ref text not null unique references public.quotes (ref) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  customer_name text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists reviews_created_idx on public.reviews (created_at desc);

alter table public.reviews enable row level security;

drop policy if exists "owner reads reviews" on public.reviews;
create policy "owner reads reviews" on public.reviews
  for select to authenticated using (public.is_owner());
