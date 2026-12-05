-- Fields used by the admin dashboard. Additive only; already applied to the live project on 2026-12-05.

alter table public.bookings add column if not exists notes text;
alter table public.bookings add column if not exists confirmed boolean not null default false;
alter table public.contacts add column if not exists handled boolean not null default false;
alter table public.contacts add column if not exists notes text;

-- Visitors can't pre-set the staff-only fields
alter policy "public can submit bookings" on public.bookings
  with check (completed = false and confirmed = false and notes is null);
alter policy "public can submit contacts" on public.contacts
  with check (handled = false and notes is null);

-- Every confirmed login is an admin (only staff accounts exist; sign-ups should be off)
insert into public.admin_users (user_id)
select id from auth.users where email_confirmed_at is not null
on conflict do nothing;
