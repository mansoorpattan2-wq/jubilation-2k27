-- JUBILATION 2K27 — Initial PostgreSQL Schema for Supabase
-- Run this migration in your Supabase SQL Editor or via Supabase CLI (`supabase db push`).
-- All tables enforce Row Level Security (RLS).

create extension if not exists "pgcrypto";

-- Helper: timestamp updater
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. PROFILES (links to auth.users for RBAC)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  role text not null default 'viewer' check (role in ('super_admin', 'admin', 'organizer', 'viewer')),
  department_code text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Security-definer role check (prevents RLS recursion)
create or replace function public.is_admin_or_organizer()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('super_admin', 'admin', 'organizer')
  );
$$;

create or replace function public.is_super_admin_or_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('super_admin', 'admin')
  );
$$;

-- Auto-create viewer profile on new auth user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'viewer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_label text not null,
  description text,
  accent_color text not null default '#85145F',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 3. DEPARTMENTS
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  short_name text not null,
  institution text not null default 'NEC',
  sub_label text,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 4. EVENTS
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  subtitle text,
  category_id uuid not null references public.categories (id) on delete restrict,
  department_id uuid not null references public.departments (id) on delete restrict,
  division text check (division in ('boys', 'girls', 'open')),
  short_description text,
  full_description text,
  objectives text,
  eligibility text,
  team_size_min integer not null default 1 check (team_size_min >= 1),
  team_size_max integer not null default 1 check (team_size_max >= team_size_min),
  team_size_label text,
  team_size_confirmed boolean not null default false,
  registration_fee numeric(10, 2),
  fee_status text not null default 'pending' check (fee_status in ('free', 'paid', 'pending')),
  prize_details text,
  prize_status text not null default 'pending' check (prize_status in ('confirmed', 'pending')),
  event_date date,
  reporting_time text,
  venue text,
  registration_deadline timestamptz,
  registration_deadline_note text,
  max_capacity integer check (max_capacity is null or max_capacity > 0),
  registration_status text not null default 'coming_soon' check (
    registration_status in ('open', 'closed', 'coming_soon', 'full')
  ),
  is_featured boolean not null default false,
  is_published boolean not null default true,
  is_archived boolean not null default false,
  poster_source_note text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_events_category on public.events (category_id);
create index if not exists idx_events_department on public.events (department_id);
create index if not exists idx_events_published on public.events (is_published, is_archived);
create index if not exists idx_events_status on public.events (registration_status);

-- 5. EVENT RULES
create table if not exists public.event_rules (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  rule_text text not null,
  sort_order integer not null default 0,
  is_confirmed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_event_rules_event on public.event_rules (event_id);

-- 6. EVENT SCHEDULES
create table if not exists public.event_schedules (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events (id) on delete set null,
  schedule_date date not null,
  track text not null default 'main' check (track in ('main', 'sports', 'cultural')),
  title text not null,
  category_label text,
  start_time text,
  end_time text,
  venue text,
  notes text,
  is_confirmed boolean not null default false,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_schedules_date on public.event_schedules (schedule_date, track);

-- 7. COORDINATORS
create table if not exists public.coordinators (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  role_type text not null check (
    role_type in ('chief_patron', 'patron', 'co_patron', 'convenor', 'co_convenor', 'sports_contact', 'student_coordinator', 'faculty_coordinator')
  ),
  designation text,
  department_id uuid references public.departments (id) on delete set null,
  department_label text,
  phone text,
  phone_verified boolean not null default true,
  email text,
  notes text,
  sort_order integer not null default 0,
  is_public boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 8. REGISTRATIONS
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  event_id uuid not null references public.events (id) on delete restrict,
  registration_type text not null default 'individual' check (registration_type in ('individual', 'team')),
  team_name text,
  lead_name text not null,
  lead_email text not null,
  lead_phone text not null,
  college_name text not null,
  department_name text not null,
  year_of_study text not null,
  consent_accepted boolean not null default false,
  status text not null default 'submitted' check (status in ('submitted', 'verified', 'waitlisted', 'cancelled')),
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (event_id, lead_email)
);

create index if not exists idx_registrations_event on public.registrations (event_id);
create index if not exists idx_registrations_reference on public.registrations (reference_code);
create index if not exists idx_registrations_status on public.registrations (status);
create index if not exists idx_registrations_phone on public.registrations (lead_phone);

-- 9. REGISTRATION MEMBERS (for team registrations)
create table if not exists public.registration_members (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations (id) on delete cascade,
  member_index integer not null,
  full_name text not null,
  email text,
  phone text,
  department_name text,
  year_of_study text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_reg_members_registration on public.registration_members (registration_id);

-- 10. SPONSORS
create table if not exists public.sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  subtitle text,
  logo_url text,
  website_url text,
  display_group text not null default 'sponsor' check (display_group in ('sponsor', 'association')),
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 11. ANNOUNCEMENTS
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  severity text not null default 'info' check (severity in ('info', 'deadline', 'update', 'urgent')),
  link_url text,
  is_pinned boolean not null default false,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 12. SITE SETTINGS (key-value JSONB configuration)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  description text,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default timezone('utc', now())
);

-- 13. AUDIT LOGS (for sensitive admin actions)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users (id) on delete set null,
  actor_email text,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_audit_logs_created on public.audit_logs (created_at desc);

-- Updated-at triggers
create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.handle_updated_at();
create trigger set_categories_updated_at before update on public.categories for each row execute function public.handle_updated_at();
create trigger set_departments_updated_at before update on public.departments for each row execute function public.handle_updated_at();
create trigger set_events_updated_at before update on public.events for each row execute function public.handle_updated_at();
create trigger set_schedules_updated_at before update on public.event_schedules for each row execute function public.handle_updated_at();
create trigger set_coordinators_updated_at before update on public.coordinators for each row execute function public.handle_updated_at();
create trigger set_registrations_updated_at before update on public.registrations for each row execute function public.handle_updated_at();
create trigger set_sponsors_updated_at before update on public.sponsors for each row execute function public.handle_updated_at();
create trigger set_announcements_updated_at before update on public.announcements for each row execute function public.handle_updated_at();

-- Registration reference generator helper
create or replace function public.generate_registration_reference()
returns text
language plpgsql
as $$
declare
  chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text := 'JUB27-';
  i integer;
begin
  for i in 1..6 loop
    code := code || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  end loop;
  return code;
end;
$$;

-- Safe RPC for public participant lookup (returns ONLY non-sensitive confirmation summary)
create or replace function public.lookup_registration_status(
  p_reference_code text,
  p_email text
)
returns table (
  reference_code text,
  event_title text,
  registration_type text,
  team_name text,
  status text,
  submitted_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    r.reference_code,
    e.title as event_title,
    r.registration_type,
    r.team_name,
    r.status,
    r.created_at as submitted_at
  from public.registrations r
  join public.events e on e.id = r.event_id
  where upper(r.reference_code) = upper(trim(p_reference_code))
    and lower(r.lead_email) = lower(trim(p_email))
  limit 1;
$$;

-- Enable Row Level Security on every table
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.departments enable row level security;
alter table public.events enable row level security;
alter table public.event_rules enable row level security;
alter table public.event_schedules enable row level security;
alter table public.coordinators enable row level security;
alter table public.registrations enable row level security;
alter table public.registration_members enable row level security;
alter table public.sponsors enable row level security;
alter table public.announcements enable row level security;
alter table public.site_settings enable row level security;
alter table public.audit_logs enable row level security;

-- RLS POLICIES
-- Profiles
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Admins can view all profiles" on public.profiles for select using (public.is_admin_or_organizer());
create policy "Super admins manage profiles" on public.profiles for all using (public.is_super_admin_or_admin()) with check (public.is_super_admin_or_admin());

-- Public read tables
create policy "Public read published categories" on public.categories for select using (is_published = true or public.is_admin_or_organizer());
create policy "Admins manage categories" on public.categories for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

create policy "Public read active departments" on public.departments for select using (is_active = true or public.is_admin_or_organizer());
create policy "Admins manage departments" on public.departments for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

create policy "Public read published events" on public.events for select using ((is_published = true and is_archived = false) or public.is_admin_or_organizer());
create policy "Admins manage events" on public.events for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

create policy "Public read rules of published events" on public.event_rules for select using (
  exists (select 1 from public.events e where e.id = event_id and e.is_published = true and e.is_archived = false)
  or public.is_admin_or_organizer()
);
create policy "Admins manage event rules" on public.event_rules for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

create policy "Public read published schedules" on public.event_schedules for select using (is_published = true or public.is_admin_or_organizer());
create policy "Admins manage schedules" on public.event_schedules for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

create policy "Public read public coordinators" on public.coordinators for select using (is_public = true or public.is_admin_or_organizer());
create policy "Admins manage coordinators" on public.coordinators for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

create policy "Public read published sponsors" on public.sponsors for select using (is_published = true or public.is_admin_or_organizer());
create policy "Admins manage sponsors" on public.sponsors for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

create policy "Public read published announcements" on public.announcements for select using (is_published = true or public.is_admin_or_organizer());
create policy "Admins manage announcements" on public.announcements for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

create policy "Public read non-sensitive site settings" on public.site_settings for select using (true);
create policy "Admins manage site settings" on public.site_settings for all using (public.is_super_admin_or_admin()) with check (public.is_super_admin_or_admin());

-- Registrations (strictly protected! Public inserts go through validated server-side API route using service role)
create policy "Admins read registrations" on public.registrations for select using (public.is_admin_or_organizer());
create policy "Admins update registrations" on public.registrations for update using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());
create policy "Super admins delete registrations" on public.registrations for delete using (public.is_super_admin_or_admin());

create policy "Admins read registration members" on public.registration_members for select using (public.is_admin_or_organizer());
create policy "Admins manage registration members" on public.registration_members for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

-- Audit logs (admins read only, written via server-side)
create policy "Admins read audit logs" on public.audit_logs for select using (public.is_super_admin_or_admin());
create policy "Admins insert audit logs" on public.audit_logs for insert with check (public.is_admin_or_organizer());

-- Storage bucket note:
-- Create a public bucket named `festival-media` in Supabase Storage for logos/banners,
-- with upload/delete policies restricted to `public.is_admin_or_organizer()`.
