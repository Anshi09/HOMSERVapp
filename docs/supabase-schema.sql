-- HomeServe Marketplace — Supabase PostgreSQL Schema & RLS Migration
-- Designed to support Customer Mobile App, Worker Mobile App, and Admin Dashboard.
-- Run inside Supabase SQL Editor or via `supabase db push`.

create extension if not exists "pgcrypto";

-- 1. User roles enum
create type public.user_role as enum ('customer', 'worker', 'admin');
create type public.verification_status as enum ('pending', 'approved', 'rejected', 'suspended');
create type public.booking_status as enum ('pending', 'confirmed', 'in-progress', 'completed', 'cancelled');
create type public.payment_status as enum ('unpaid', 'authorized', 'paid', 'refunded');
create type public.job_status as enum ('open', 'quoted', 'accepted', 'closed');
create type public.recurrence_type as enum ('one-time', 'daily', 'weekly', 'monthly', 'custom');
create type public.complaint_status as enum ('submitted', 'under-review', 'resolved');

-- 2. Profiles (shared identity for customers, workers, admins)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'customer',
  full_name text not null,
  phone text unique not null,
  email text,
  city text not null default 'bengaluru',
  area text,
  avatar_url text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Saved customer addresses (private)
create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  label text not null check (label in ('Home', 'Work', 'Parents', 'Other')),
  flat_or_house text not null,
  street_area text not null,
  landmark text,
  city text not null,
  pincode text not null check (length(pincode) = 6),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Service categories & services catalog (public read)
create table public.service_categories (
  id text primary key,
  name text not null,
  short_name text not null,
  description text not null,
  starting_price integer not null check (starting_price >= 0),
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.services (
  id text primary key,
  category_id text not null references public.service_categories(id),
  title text not null,
  summary text not null,
  duration_minutes integer not null,
  base_price integer not null check (base_price >= 0),
  warranty_days integer not null default 30,
  included_items text[] not null default '{}',
  excluded_items text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Worker profiles, verification, skills & pricing
create table public.worker_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  headline text not null,
  bio text not null,
  verification_status public.verification_status not null default 'pending',
  city text not null,
  service_areas text[] not null default '{}',
  experience_years integer not null default 0,
  completed_jobs integer not null default 0,
  rating numeric(3,2) not null default 0.00,
  review_count integer not null default 0,
  base_visit_charge integer not null,
  languages text[] not null default '{}',
  available_today boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.worker_services (
  worker_id uuid not null references public.worker_profiles(id) on delete cascade,
  service_id text not null references public.services(id) on delete cascade,
  custom_price integer not null check (custom_price >= 0),
  primary key (worker_id, service_id)
);

-- 6. Custom Jobs & Quotations
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  category_id text not null references public.service_categories(id),
  title text not null,
  description text not null,
  estimated_budget integer,
  city text not null,
  address_summary text not null,
  preferred_date date not null,
  urgency text not null check (urgency in ('flexible', 'this-week', 'urgent')),
  status public.job_status not null default 'open',
  created_at timestamptz not null default now()
);

create table public.job_media (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  storage_path text not null, -- Private bucket; issue signed URLs via Edge Function
  media_type text not null check (media_type in ('image', 'video')),
  created_at timestamptz not null default now()
);

create table public.quotations (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  worker_id uuid not null references public.worker_profiles(id) on delete cascade,
  price integer not null check (price > 0),
  additional_charges integer not null default 0,
  estimated_duration text not null,
  earliest_date date not null,
  time_slot text not null,
  message text not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  unique (job_id, worker_id)
);

-- 7. Bookings (with unique constraint preventing double booking same pro + slot)
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text unique not null,
  customer_id uuid not null references public.profiles(id),
  worker_id uuid not null references public.worker_profiles(id),
  service_id text not null references public.services(id),
  address_id uuid references public.addresses(id),
  address_summary text not null,
  scheduled_date date not null,
  time_slot text not null,
  recurrence public.recurrence_type not null default 'one-time',
  status public.booking_status not null default 'pending',
  payment_status public.payment_status not null default 'unpaid',
  base_amount integer not null,
  additional_charges integer not null default 0,
  gst_amount integer not null default 0,
  discount_amount integer not null default 0,
  total_amount integer not null,
  arrival_otp char(4) not null,
  source_job_id uuid references public.jobs(id),
  source_quotation_id uuid references public.quotations(id),
  notes text,
  created_at timestamptz not null default now()
);

create unique index idx_prevent_double_booking
  on public.bookings (worker_id, scheduled_date, time_slot)
  where status in ('pending', 'confirmed', 'in-progress');

-- 8. Conversations & Messages
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid unique not null references public.bookings(id) on delete cascade,
  customer_id uuid not null references public.profiles(id),
  worker_id uuid not null references public.worker_profiles(id),
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id),
  body text not null,
  created_at timestamptz not null default now()
);

-- 9. Payments (updated only via verified Edge Function webhook)
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id),
  customer_id uuid not null references public.profiles(id),
  amount integer not null,
  method text not null,
  status public.payment_status not null,
  gateway_order_id text,
  gateway_payment_id text,
  webhook_verified boolean not null default false,
  created_at timestamptz not null default now()
);

-- 10. Reviews & Complaints
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid unique not null references public.bookings(id),
  customer_id uuid not null references public.profiles(id),
  worker_id uuid not null references public.worker_profiles(id),
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now()
);

create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id),
  customer_id uuid not null references public.profiles(id),
  subject text not null,
  description text not null,
  status public.complaint_status not null default 'submitted',
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null,
  title text not null,
  body text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.worker_profiles enable row level security;
alter table public.jobs enable row level security;
alter table public.quotations enable row level security;
alter table public.bookings enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.payments enable row level security;
alter table public.reviews enable row level security;
alter table public.complaints enable row level security;
alter table public.notifications enable row level security;

-- Core Customer RLS Policies
create policy "Users manage own profile" on public.profiles
  for all using (auth.uid() = id);

create policy "Customers manage own addresses" on public.addresses
  for all using (auth.uid() = customer_id);

create policy "Anyone can view approved workers" on public.worker_profiles
  for select using (verification_status = 'approved');

create policy "Customers manage own jobs" on public.jobs
  for all using (auth.uid() = customer_id);

create policy "Customers view quotes for own jobs" on public.quotations
  for select using (
    exists (select 1 from public.jobs where jobs.id = quotations.job_id and jobs.customer_id = auth.uid())
  );

create policy "Customers view own bookings" on public.bookings
  for select using (auth.uid() = customer_id);

create policy "Customers access own conversations" on public.conversations
  for select using (auth.uid() = customer_id);

create policy "Customers access own messages" on public.messages
  for all using (
    exists (
      select 1 from public.conversations c
      where c.id = messages.conversation_id and c.customer_id = auth.uid()
    )
  );

create policy "Customers view own payments" on public.payments
  for select using (auth.uid() = customer_id);

create policy "Customers write reviews for own completed bookings" on public.reviews
  for insert with check (
    auth.uid() = customer_id and exists (
      select 1 from public.bookings b
      where b.id = reviews.booking_id and b.customer_id = auth.uid() and b.status = 'completed'
    )
  );

create policy "Customers manage own complaints" on public.complaints
  for all using (auth.uid() = customer_id);

create policy "Users manage own notifications" on public.notifications
  for all using (auth.uid() = user_id);
