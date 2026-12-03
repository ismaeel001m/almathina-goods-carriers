-- 0005_payments.sql
-- Razorpay advance payments. Only the advance is taken online; the balance is
-- still settled on delivery, as the freight terms describe.

alter table public.quotes add column if not exists payment_status text not null default 'unpaid';
alter table public.quotes drop constraint if exists quotes_payment_status_check;
alter table public.quotes
  add constraint quotes_payment_status_check
  check (payment_status in ('unpaid', 'created', 'paid', 'failed', 'refunded'));

alter table public.quotes add column if not exists advance_amount integer;
alter table public.quotes add column if not exists razorpay_order_id text;
alter table public.quotes add column if not exists razorpay_payment_id text;
alter table public.quotes add column if not exists paid_at timestamptz;
alter table public.quotes add column if not exists refund_id text;
alter table public.quotes add column if not exists refunded_at timestamptz;

create index if not exists quotes_razorpay_order_idx on public.quotes (razorpay_order_id);

-- Webhook deliveries, so a redelivered event id cannot be applied twice.
create table if not exists public.payment_events (
  id text primary key,
  type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.payment_events enable row level security;

drop policy if exists "owner reads payment events" on public.payment_events;
create policy "owner reads payment events" on public.payment_events
  for select to authenticated using (public.is_owner());

-- The API writes them with the service role, which bypasses RLS.
drop policy if exists "owner writes payment events" on public.payment_events;
create policy "owner writes payment events" on public.payment_events
  for insert to authenticated with check (public.is_owner());
