-- 0006_moderation.sql
-- Owner control over submitted bookings, and a record of every customer message.

alter table public.quotes drop constraint if exists quotes_status_check;
alter table public.quotes
  add constraint quotes_status_check
  check (status in ('new', 'contacted', 'booked', 'declined', 'spam'));

alter table public.quotes add column if not exists verified_by_owner boolean not null default false;
alter table public.quotes add column if not exists verified_at timestamptz;
alter table public.quotes add column if not exists deleted_at timestamptz;
alter table public.quotes add column if not exists delete_reason text;

create index if not exists quotes_deleted_idx on public.quotes (deleted_at);

create table if not exists public.notifications (
  id text primary key,
  ref text,
  channel text not null check (channel in ('whatsapp', 'email')),
  recipient text not null,
  subject text not null default '',
  body text not null,
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed', 'skipped')),
  error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create index if not exists notifications_created_idx on public.notifications (created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "owner reads notifications" on public.notifications;
create policy "owner reads notifications" on public.notifications
  for select to authenticated using (public.is_owner());

drop policy if exists "owner writes notifications" on public.notifications;
create policy "owner writes notifications" on public.notifications
  for insert to authenticated with check (public.is_owner());
