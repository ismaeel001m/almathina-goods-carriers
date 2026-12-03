-- 0004_jobs.sql
-- The owner half of tracking: a status history the customer can read, and a
-- pickup city that is no longer assumed to be Madurai.

-- Shipments may now be declined as well as moved forward.
alter table public.shipments drop constraint if exists shipments_status_check;
alter table public.shipments
  add constraint shipments_status_check
  check (status in ('booked', 'loading', 'in_transit', 'delivered', 'declined'));

-- The pickup city as far as the pin code settles it. Empty means the owner has
-- not confirmed it yet, and the customer page hides the field rather than guess.
alter table public.quotes add column if not exists pickup_city text;

create table if not exists public.shipment_events (
  id uuid primary key default gen_random_uuid(),
  shipment_ref text not null references public.shipments (ref) on delete cascade,
  status text not null check (status in ('booked', 'loading', 'in_transit', 'delivered', 'declined')),
  note text,
  changed_by text,
  created_at timestamptz not null default now()
);

create index if not exists shipment_events_ref_idx
  on public.shipment_events (shipment_ref, created_at);

alter table public.shipment_events enable row level security;

drop policy if exists "owner reads shipment events" on public.shipment_events;
create policy "owner reads shipment events" on public.shipment_events
  for select to authenticated using (public.is_owner());

drop policy if exists "owner writes shipment events" on public.shipment_events;
create policy "owner writes shipment events" on public.shipment_events
  for insert to authenticated with check (public.is_owner());

-- The existing history for jobs that were created before this migration, so no
-- shipment opens with an empty trail.
insert into public.shipment_events (shipment_ref, status, note, created_at)
select s.ref, s.status, 'Recorded when history was added', s.scheduled_for
from public.shipments s
where not exists (select 1 from public.shipment_events e where e.shipment_ref = s.ref);
