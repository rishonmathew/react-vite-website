-- Asthi Mortgage Group: baseline schema and security lockdown
-- ---------------------------------------------------------------------------
-- Safe to run more than once. It never drops a table or a column and never
-- deletes a row. It does replace the row level security (RLS) policies on the
-- four site tables, because old, looser policies would otherwise stay active
-- alongside the new ones.
--
-- Run it in the Supabase dashboard: SQL Editor > New query > paste > Run.
-- Then add the admin account (step at the bottom of this file).
-- ---------------------------------------------------------------------------

begin;

create extension if not exists pgcrypto;

-- 1. Tables (created only if missing; matches what the live project has today)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  preferred_day date,
  preferred_time time,
  topic text,
  notify_sms boolean not null default false,
  marketing_opt_in boolean not null default false
);

create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  message text not null
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text,
  rating integer not null default 5,
  message text not null,
  approved boolean not null default false
);

create table if not exists public.page_views (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  page_path text not null,
  user_agent text
);

-- 2. New column: lets the admin page mark a booking as done
alter table public.bookings add column if not exists completed boolean not null default false;

-- 3. Sanity limits on what the public forms can send. NOT VALID means existing
--    rows are left alone; only new and edited rows are checked.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'bookings_input_limits') then
    alter table public.bookings add constraint bookings_input_limits check (
      char_length(first_name) between 1 and 100
      and char_length(last_name) between 1 and 100
      and char_length(email) between 3 and 254
      and char_length(phone) between 6 and 30
      and char_length(coalesce(topic, '')) <= 2000
    ) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'contacts_input_limits') then
    alter table public.contacts add constraint contacts_input_limits check (
      char_length(name) between 1 and 120
      and char_length(email) between 3 and 254
      and char_length(message) between 1 and 5000
    ) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'testimonials_input_limits') then
    alter table public.testimonials add constraint testimonials_input_limits check (
      char_length(name) between 1 and 80
      and char_length(coalesce(email, '')) <= 254
      and char_length(message) between 1 and 2000
      and rating between 1 and 5
    ) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'page_views_input_limits') then
    alter table public.page_views add constraint page_views_input_limits check (
      char_length(page_path) <= 300
      and char_length(coalesce(user_agent, '')) <= 500
    ) not valid;
  end if;
end $$;

-- 4. Indexes for the admin dashboard's "newest first" lists and 7 day chart
create index if not exists bookings_created_at_idx on public.bookings (created_at desc);
create index if not exists contacts_created_at_idx on public.contacts (created_at desc);
create index if not exists testimonials_approved_created_idx on public.testimonials (approved, created_at desc);
create index if not exists page_views_created_at_idx on public.page_views (created_at);

-- 5. Who counts as an admin. Signing in is not enough on its own: Supabase
--    lets anyone create an account by default, so admin rights come from this list.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 6. Row level security: replace every existing policy on the site tables
alter table public.bookings enable row level security;
alter table public.contacts enable row level security;
alter table public.testimonials enable row level security;
alter table public.page_views enable row level security;

do $$
declare p record;
begin
  for p in
    select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('bookings', 'contacts', 'testimonials', 'page_views')
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

-- Visitors can send a booking, message, review or page view, and nothing more
create policy "public can submit bookings" on public.bookings
  for insert to anon, authenticated with check (completed = false);
create policy "public can submit contacts" on public.contacts
  for insert to anon, authenticated with check (true);
create policy "public can submit reviews" on public.testimonials
  for insert to anon, authenticated with check (approved = false);
create policy "public can log page views" on public.page_views
  for insert to anon, authenticated with check (true);

-- Visitors can read approved reviews only (for the home page)
create policy "public can read approved reviews" on public.testimonials
  for select to anon, authenticated using (approved = true);

-- Admins can read, update and delete everything
create policy "admins manage bookings" on public.bookings
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins manage contacts" on public.contacts
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins manage reviews" on public.testimonials
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins read page views" on public.page_views
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Table privileges to match (RLS still applies on top)
revoke all on public.bookings, public.contacts, public.testimonials, public.page_views from anon;
grant insert on public.bookings, public.contacts, public.testimonials, public.page_views to anon;
grant select (id, created_at, name, rating, message, approved) on public.testimonials to anon;
grant select, insert, update, delete on public.bookings, public.contacts, public.testimonials, public.page_views to authenticated;

commit;

-- ---------------------------------------------------------------------------
-- After running: make the broker's login an admin (change the email to the
-- one used on /login), then run this on its own:
--
--   insert into public.admin_users (user_id)
--   select id from auth.users where email = 'alfie@asthimortgage.com.au'
--   on conflict do nothing;
--
-- And in Authentication > Sign In / Providers, turn off "Allow new users to
-- sign up" so nobody else can create an account.
-- ---------------------------------------------------------------------------
