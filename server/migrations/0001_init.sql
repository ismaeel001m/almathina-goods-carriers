-- 0001_init.sql
-- Almathina Goods Carriers. Run in order against the Supabase project.

create extension if not exists "pgcrypto";

-- Sign in accounts. One row per Supabase Auth user.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text,
  role text not null default 'customer' check (role in ('owner', 'staff', 'customer')),
  created_at timestamptz not null default now()
);

-- The single row the public site reads. Everything the owner edits lives here.
create table if not exists public.business_profile (
  id text primary key default 'primary',
  tamil_name text not null,
  english_name text not null,
  proprietor_ta text not null default '',
  proprietor_en text not null default '',
  phone1 text not null,
  phone2 text not null,
  whatsapp text not null,
  email text not null,
  address_ta text not null default '',
  address_en text not null default '',
  pincode text not null default '',
  city text not null default 'Madurai',
  map_url text,
  justdial_url text,
  gstin text,
  legal_entity_name text,
  sac_code text,
  grievance_officer_name text,
  grievance_officer_phone text,
  udyam_no text,
  hours_ta text not null default '',
  hours_en text not null default '',
  tagline_ta text not null default '',
  tagline_en text not null default '',
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.rate_cards (
  id text primary key,
  rate_class text not null unique,
  min_charge integer not null check (min_charge >= 0),
  per_km integer not null check (per_km >= 0),
  labour_charge integer not null default 0 check (labour_charge >= 0),
  sort integer not null default 0,
  active boolean not null default true
);

create table if not exists public.vehicles (
  id text primary key,
  "class" text not null,
  model text not null default '',
  plate text not null unique,
  body text not null check (body in ('open', 'high_side', 'covered', 'container')),
  capacity_kg integer check (capacity_kg is null or capacity_kg > 0),
  length_ft numeric(4, 1),
  capacity_cbm numeric(6, 1),
  rate_class text references public.rate_cards (rate_class) on update cascade,
  photo_url text,
  suits_ta text not null default '',
  suits_en text not null default '',
  allowed_categories text[] not null default '{}',
  permit_no text,
  permit_expiry date,
  fitness_expiry date,
  insurance_expiry date,
  published boolean not null default false,
  active boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.services (
  id text primary key,
  slug text not null unique,
  sort integer not null default 0,
  published boolean not null default true,
  title_ta text,
  title_en text,
  body_ta text,
  body_en text
);

create table if not exists public.media (
  id text primary key,
  url text not null,
  kind text not null check (kind in ('photo', 'video', 'document', 'embed')),
  section text not null default 'gallery',
  alt_ta text not null default '',
  alt_en text not null default '',
  publicly_visible boolean not null default true,
  published boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists public.quotes (
  id text primary key,
  ref text not null unique,
  created_at timestamptz not null default now(),
  customer_name text not null,
  phone text not null,
  email text,
  company text,
  customer_gstin text,
  pickup_pincode text not null,
  drop_city text not null,
  vehicle_id text not null references public.vehicles (id),
  goods_category text not null,
  description text not null,
  weight_kg integer not null check (weight_kg > 0),
  distance_km numeric(7, 1) not null,
  pickup_date date,
  loading_help boolean not null default false,
  insured boolean not null default false,
  declared_value integer,
  eway_bill_no text,
  drug_licence_no text,
  licence_ref text,
  freight integer not null,
  labour integer not null default 0,
  subtotal integer not null,
  gst integer not null default 0,
  total integer not null,
  status text not null default 'new' check (status in ('new', 'contacted', 'booked', 'declined')),
  declaration_accepted_at timestamptz not null,
  declaration_version text not null,
  declaration_ip_hash text not null
);

create table if not exists public.shipments (
  id text primary key,
  ref text not null unique,
  vehicle_id text references public.vehicles (id),
  plate text not null,
  status text not null default 'booked' check (status in ('booked', 'loading', 'in_transit', 'delivered')),
  pickup_city text not null default 'Madurai',
  drop_city text not null,
  scheduled_for timestamptz not null,
  lr_no text,
  declared_value integer,
  insured boolean not null default false,
  insurance_ref text,
  eway_bill_no text,
  goods_category text,
  goods_declaration jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.goods_incidents (
  id text primary key,
  ref text,
  kind text not null,
  description text not null default '',
  police_complaint_no text,
  action_taken text,
  created_at timestamptz not null default now()
);

create table if not exists public.content_audit (
  id bigserial primary key,
  table_name text not null,
  row_id text not null,
  action text not null,
  old_value jsonb,
  new_value jsonb,
  changed_by text not null,
  changed_at timestamptz not null default now()
);

create index if not exists quotes_created_at_idx on public.quotes (created_at desc);
create index if not exists quotes_vehicle_idx on public.quotes (vehicle_id);
create index if not exists shipments_scheduled_idx on public.shipments (scheduled_for);
create index if not exists shipments_vehicle_idx on public.shipments (vehicle_id);
create index if not exists vehicles_published_idx on public.vehicles (published, active, sort);
create index if not exists audit_changed_at_idx on public.content_audit (changed_at desc);
