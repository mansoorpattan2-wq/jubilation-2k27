-- =============================================================================
-- JUBILATION 2K27 — COMPLETE SUPABASE SETUP SCRIPT (Idempotent, Safe to Re-run)
-- Built for 2,000+ student registrations with Row Level Security (RLS).
--
-- HOW TO RUN:
--   1. Open: https://supabase.com/dashboard/project/tcdedgzgpgchsnzldxhv/sql/new
--   2. Paste this entire file and click "Run".
--   3. After signing up an organizer email under Authentication -> Users,
--      run:
--      update public.profiles set role = 'super_admin' where email = 'your-email@nrtec.in';
-- =============================================================================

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

-- 8. REGISTRATIONS (Optimized for 2,000+ student entries)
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
create index if not exists idx_registrations_created on public.registrations (created_at desc);

-- 9. REGISTRATION MEMBERS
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

-- 12. SITE SETTINGS
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  description text,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default timezone('utc', now())
);

-- 13. AUDIT LOGS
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

-- Triggers (idempotent drop + create)
drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.handle_updated_at();
drop trigger if exists set_categories_updated_at on public.categories;
create trigger set_categories_updated_at before update on public.categories for each row execute function public.handle_updated_at();
drop trigger if exists set_departments_updated_at on public.departments;
create trigger set_departments_updated_at before update on public.departments for each row execute function public.handle_updated_at();
drop trigger if exists set_events_updated_at on public.events;
create trigger set_events_updated_at before update on public.events for each row execute function public.handle_updated_at();
drop trigger if exists set_schedules_updated_at on public.event_schedules;
create trigger set_schedules_updated_at before update on public.event_schedules for each row execute function public.handle_updated_at();
drop trigger if exists set_coordinators_updated_at on public.coordinators;
create trigger set_coordinators_updated_at before update on public.coordinators for each row execute function public.handle_updated_at();
drop trigger if exists set_registrations_updated_at on public.registrations;
create trigger set_registrations_updated_at before update on public.registrations for each row execute function public.handle_updated_at();
drop trigger if exists set_sponsors_updated_at on public.sponsors;
create trigger set_sponsors_updated_at before update on public.sponsors for each row execute function public.handle_updated_at();
drop trigger if exists set_announcements_updated_at on public.announcements;
create trigger set_announcements_updated_at before update on public.announcements for each row execute function public.handle_updated_at();

-- Helper Functions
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

-- Enable RLS on all 13 tables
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

-- Drop & recreate RLS Policies cleanly
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles" on public.profiles for select using (public.is_admin_or_organizer());
drop policy if exists "Super admins manage profiles" on public.profiles;
create policy "Super admins manage profiles" on public.profiles for all using (public.is_super_admin_or_admin()) with check (public.is_super_admin_or_admin());

drop policy if exists "Public read published categories" on public.categories;
create policy "Public read published categories" on public.categories for select using (is_published = true or public.is_admin_or_organizer());
drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

drop policy if exists "Public read active departments" on public.departments;
create policy "Public read active departments" on public.departments for select using (is_active = true or public.is_admin_or_organizer());
drop policy if exists "Admins manage departments" on public.departments;
create policy "Admins manage departments" on public.departments for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

drop policy if exists "Public read published events" on public.events;
create policy "Public read published events" on public.events for select using ((is_published = true and is_archived = false) or public.is_admin_or_organizer());
drop policy if exists "Admins manage events" on public.events;
create policy "Admins manage events" on public.events for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

drop policy if exists "Public read rules of published events" on public.event_rules;
create policy "Public read rules of published events" on public.event_rules for select using (
  exists (select 1 from public.events e where e.id = event_id and e.is_published = true and e.is_archived = false)
  or public.is_admin_or_organizer()
);
drop policy if exists "Admins manage event rules" on public.event_rules;
create policy "Admins manage event rules" on public.event_rules for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

drop policy if exists "Public read published schedules" on public.event_schedules;
create policy "Public read published schedules" on public.event_schedules for select using (is_published = true or public.is_admin_or_organizer());
drop policy if exists "Admins manage schedules" on public.event_schedules;
create policy "Admins manage schedules" on public.event_schedules for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

drop policy if exists "Public read public coordinators" on public.coordinators;
create policy "Public read public coordinators" on public.coordinators for select using (is_public = true or public.is_admin_or_organizer());
drop policy if exists "Admins manage coordinators" on public.coordinators;
create policy "Admins manage coordinators" on public.coordinators for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

drop policy if exists "Public read published sponsors" on public.sponsors;
create policy "Public read published sponsors" on public.sponsors for select using (is_published = true or public.is_admin_or_organizer());
drop policy if exists "Admins manage sponsors" on public.sponsors;
create policy "Admins manage sponsors" on public.sponsors for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

drop policy if exists "Public read published announcements" on public.announcements;
create policy "Public read published announcements" on public.announcements for select using (is_published = true or public.is_admin_or_organizer());
drop policy if exists "Admins manage announcements" on public.announcements;
create policy "Admins manage announcements" on public.announcements for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

drop policy if exists "Public read non-sensitive site settings" on public.site_settings;
create policy "Public read non-sensitive site settings" on public.site_settings for select using (true);
drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings" on public.site_settings for all using (public.is_super_admin_or_admin()) with check (public.is_super_admin_or_admin());

drop policy if exists "Admins read registrations" on public.registrations;
create policy "Admins read registrations" on public.registrations for select using (public.is_admin_or_organizer());
drop policy if exists "Admins update registrations" on public.registrations;
create policy "Admins update registrations" on public.registrations for update using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());
drop policy if exists "Super admins delete registrations" on public.registrations;
create policy "Super admins delete registrations" on public.registrations for delete using (public.is_super_admin_or_admin());

drop policy if exists "Admins read registration members" on public.registration_members;
create policy "Admins read registration members" on public.registration_members for select using (public.is_admin_or_organizer());
drop policy if exists "Admins manage registration members" on public.registration_members;
create policy "Admins manage registration members" on public.registration_members for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

drop policy if exists "Admins read audit logs" on public.audit_logs;
create policy "Admins read audit logs" on public.audit_logs for select using (public.is_super_admin_or_admin());
drop policy if exists "Admins insert audit logs" on public.audit_logs;
create policy "Admins insert audit logs" on public.audit_logs for insert with check (public.is_admin_or_organizer());

-- =============================================================================
-- SEED VERIFIED POSTER DATA
-- =============================================================================

insert into public.categories (slug, name, short_label, description, accent_color, sort_order) values
  ('technical', 'Technical', 'TECH', 'Engineering, software, electronics, and design competitions across NEC departments.', '#85145F', 1),
  ('cultural', 'Cultural', 'CULTURAL', 'Stage performances and cultural celebrations scheduled for 8–9 January 2027.', '#FF5B25', 2),
  ('sports', 'Sports', 'SPORTS', 'Inter-collegiate athletics and team championships scheduled for 6–7 January 2027.', '#FFC928', 3),
  ('management', 'Management', 'MBA', 'Business acumen, strategy, leadership, and market simulation challenges by MBA.', '#C0267D', 4),
  ('pharmacy', 'Pharmacy', 'NIPS', 'Pharmaceutical sciences quizzes, poster presentations, and innovation showcases by NIPS.', '#FF7A3D', 5)
on conflict (slug) do update set
  name = excluded.name,
  short_label = excluded.short_label,
  description = excluded.description,
  accent_color = excluded.accent_color,
  sort_order = excluded.sort_order;

insert into public.departments (code, name, short_name, institution, sub_label, sort_order) values
  ('CIVIL', 'Civil Engineering', 'CIVIL', 'NEC', null, 1),
  ('EEE', 'Electrical & Electronics Engineering', 'EEE', 'NEC', null, 2),
  ('MECH', 'Mechanical Engineering', 'MECH', 'NEC', null, 3),
  ('ECE', 'Electronics & Communication Engineering', 'ECE', 'NEC', null, 4),
  ('CSE_IT_MCA', 'CSE, IT & MCA', 'CSE / IT / MCA', 'NEC', 'AI, AI&ML, Data Science, Cyber Security', 5),
  ('MBA', 'Master of Business Administration', 'MBA', 'NEC', null, 6),
  ('NIPS', 'Narasaraopeta Institute of Pharmaceutical Sciences', 'NIPS', 'NIPS', 'ESTD: 2007', 7),
  ('SPORTS', 'Physical Education & Sports', 'SPORTS', 'NEC', 'Inter-Collegiate Championships', 8),
  ('CULTURAL', 'Cultural Affairs', 'CULTURAL', 'NEC', '8th & 9th January 2027', 9)
on conflict (code) do update set
  name = excluded.name,
  short_name = excluded.short_name,
  institution = excluded.institution,
  sub_label = excluded.sub_label,
  sort_order = excluded.sort_order;

with cats as (select id, slug from public.categories),
     deps as (select id, code from public.departments)
insert into public.events (
  slug, title, subtitle, category_id, department_id, division,
  short_description, team_size_min, team_size_max, team_size_label, team_size_confirmed,
  registration_deadline, registration_deadline_note, registration_status, is_featured, poster_source_note
)
values
  ('tech-showcase', 'Tech Showcase', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'CIVIL'), 'open', 'Civil Engineering technical showcase listed on the official JUBILATION 2K27 poster. Full rules and schedule pending organizer confirmation.', 1, 1, '1 Participant (per poster general guideline; confirm before launch)', false, null, 'Pending organizer confirmation', 'open', true, 'Listed under CIVIL on official poster'),
  ('briefing-deck', 'Briefing Deck', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'CIVIL'), 'open', 'Civil Engineering presentation competition listed on the official JUBILATION 2K27 poster. Detailed format and guidelines pending confirmation.', 1, 1, '1 Participant (per poster general guideline; confirm before launch)', false, null, 'Pending organizer confirmation', 'open', false, 'Listed under CIVIL on official poster'),
  ('brain-teaser', 'Brain Teaser', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'CIVIL'), 'open', 'Civil Engineering analytical challenge listed on the official JUBILATION 2K27 poster. Round structure and rules pending confirmation.', 1, 1, '1 Participant (per poster general guideline; confirm before launch)', false, null, 'Pending organizer confirmation', 'open', false, 'Listed under CIVIL on official poster'),
  ('electra-hack', 'Electra Hack', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'EEE'), 'open', 'Electrical & Electronics Engineering challenge listed on the official JUBILATION 2K27 poster. Event format and rules pending confirmation.', 1, 1, '1 Participant (per poster general guideline; confirm before launch)', false, null, 'Pending organizer confirmation', 'open', true, 'Listed under EEE on official poster'),
  ('techiq', 'TechIQ', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'EEE'), 'open', 'EEE technical knowledge challenge listed on the official JUBILATION 2K27 poster. Quiz guideline notes 3 students — pending organizer confirmation.', 1, 3, 'Up to 3 Students (verify against Quiz guideline)', false, null, 'Pending organizer confirmation', 'open', false, 'Listed under EEE on official poster'),
  ('project-pulse', 'Project Pulse', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'EEE'), 'open', 'EEE project presentation event listed on the official JUBILATION 2K27 poster. Team size guideline pending confirmation.', 1, 3, 'Up to 3 Students (verify against Project Expo guideline)', false, null, 'Pending organizer confirmation', 'open', false, 'Listed under EEE on official poster'),
  ('yantralayam', 'Yantralayam', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'MECH'), 'open', 'Mechanical Engineering flagship competition listed on the official JUBILATION 2K27 poster. Complete rules and venue pending confirmation.', 1, 2, '1–2 Participants (verify if Model Making guideline applies)', false, null, 'Pending organizer confirmation', 'open', true, 'Listed under MECH on official poster'),
  ('mech-slides', 'Mech Slides', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'MECH'), 'open', 'Mechanical Engineering presentation competition listed on the official JUBILATION 2K27 poster. Official rules pending confirmation.', 1, 1, '1 Participant (per poster general guideline; confirm before launch)', false, null, 'Pending organizer confirmation', 'open', false, 'Listed under MECH on official poster'),
  ('quiz-thunder', 'Quiz Thunder', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'MECH'), 'open', 'Mechanical Engineering quiz competition listed on the official JUBILATION 2K27 poster. Poster guideline lists 3 students for Quiz events.', 1, 3, '3 Students (per poster Quiz guideline)', true, null, 'Pending organizer confirmation', 'open', false, 'Listed under MECH on official poster'),
  ('project-expo', 'Project Expo', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'ECE'), 'open', 'ECE project exhibition listed on the official JUBILATION 2K27 poster. Poster guideline specifies 3 students for Project Expo.', 1, 3, '3 Students (per poster Project Expo guideline)', true, null, 'Pending organizer confirmation', 'open', true, 'Listed under ECE on official poster'),
  ('circutrix', 'Circutrix', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'ECE'), 'open', 'Electronics & Communication circuit competition listed on the official JUBILATION 2K27 poster. Official format pending confirmation.', 1, 1, '1 Participant (per poster general guideline; confirm before launch)', false, null, 'Pending organizer confirmation', 'open', false, 'Listed under ECE on official poster'),
  ('technical-quiz', 'Technical Quiz', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'ECE'), 'open', 'ECE technical quiz listed on the official JUBILATION 2K27 poster (printed as Technical Qiz). Poster guideline specifies 3 students for Quiz.', 1, 3, '3 Students (per poster Quiz guideline)', true, null, 'Pending organizer confirmation', 'open', false, 'Listed under ECE on official poster'),
  ('compile-clash', 'Compile Clash', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'CSE_IT_MCA'), 'open', 'Coding competition by CSE, IT & MCA (AI, AI&ML, Data Science, Cyber Security). Full rules and platform details pending confirmation.', 1, 1, '1 Participant (per poster general guideline)', true, null, 'Pending organizer confirmation', 'open', true, 'Listed under CSE, IT, MCA on official poster'),
  ('web-canvas', 'Web Canvas', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'CSE_IT_MCA'), 'open', 'Web design & development competition by CSE, IT & MCA. Detailed judging criteria and rules pending organizer confirmation.', 1, 1, '1 Participant (per poster general guideline)', true, null, 'Pending organizer confirmation', 'open', true, 'Listed under CSE, IT, MCA on official poster'),
  ('mind-spark', 'Mind Spark', null, (select id from cats where slug = 'technical'), (select id from deps where code = 'CSE_IT_MCA'), 'open', 'Technical aptitude and ideation event by CSE, IT & MCA. Official round details pending confirmation.', 1, 1, '1 Participant (per poster general guideline; confirm before launch)', false, null, 'Pending organizer confirmation', 'open', false, 'Listed under CSE, IT, MCA on official poster'),
  ('bizwhiz', 'BizWhiz', 'Business Quiz', (select id from cats where slug = 'management'), (select id from deps where code = 'MBA'), 'open', 'Business quiz hosted by the Department of MBA. Poster guideline specifies 3 students for Quiz events.', 1, 3, '3 Students (per poster Quiz guideline)', true, null, 'Pending organizer confirmation', 'open', true, 'Listed under MBA on official poster'),
  ('smart-manager', 'Smart Manager', 'Young Manager', (select id from cats where slug = 'management'), (select id from deps where code = 'MBA'), 'open', 'Young Manager competition hosted by the Department of MBA. Full rounds and rules pending confirmation.', 1, 1, '1 Participant (per poster general guideline)', true, null, 'Pending organizer confirmation', 'open', false, 'Listed under MBA on official poster'),
  ('nexa-trade', 'Nexa Trade', 'Market Makers', (select id from cats where slug = 'management'), (select id from deps where code = 'MBA'), 'open', 'Market Makers competition hosted by the Department of MBA. Format and rules pending confirmation.', 1, 1, '1 Participant (per poster general guideline; confirm before launch)', false, null, 'Pending organizer confirmation', 'open', false, 'Listed under MBA on official poster'),
  ('nips-quiz', 'Quiz', 'Pharmacy Quiz', (select id from cats where slug = 'pharmacy'), (select id from deps where code = 'NIPS'), 'open', 'Pharmacy quiz hosted by Narasaraopeta Institute of Pharmaceutical Sciences (NIPS). Poster guideline specifies 3 students for Quiz events.', 1, 3, '3 Students (per poster Quiz guideline)', true, null, 'Pending organizer confirmation', 'open', false, 'Listed under NIPS on official poster'),
  ('poster-presentation', 'Poster Presentation', null, (select id from cats where slug = 'pharmacy'), (select id from deps where code = 'NIPS'), 'open', 'Pharmaceutical sciences poster presentation hosted by NIPS. Poster dimensions and topic guidelines pending confirmation.', 1, 1, '1 Participant (per poster general guideline; confirm before launch)', false, null, 'Pending organizer confirmation', 'open', false, 'Listed under NIPS on official poster'),
  ('innovative-hub', 'Innovative Hub', null, (select id from cats where slug = 'pharmacy'), (select id from deps where code = 'NIPS'), 'open', 'Innovation showcase hosted by NIPS. Model/prototype guidelines and judging rules pending confirmation.', 1, 2, '1–2 Participants (verify if Model Making guideline applies)', false, null, 'Pending organizer confirmation', 'open', true, 'Listed under NIPS on official poster'),
  ('kabaddi-boys', 'Kabaddi (Boys)', 'Inter-Collegiate Championship', (select id from cats where slug = 'sports'), (select id from deps where code = 'SPORTS'), 'boys', 'Inter-collegiate Boys Kabaddi tournament scheduled during the sports block (6–7 January 2027). Team roster size pending confirmation.', 1, 12, 'Team size pending sports committee confirmation', false, null, '6–7 Jan 2027 sports block; deadline pending confirmation', 'open', true, 'Listed under Sports (Boys) on official poster'),
  ('volleyball-boys', 'Volleyball (Boys)', 'Inter-Collegiate Championship', (select id from cats where slug = 'sports'), (select id from deps where code = 'SPORTS'), 'boys', 'Inter-collegiate Boys Volleyball tournament scheduled during the sports block (6–7 January 2027). Team roster size pending confirmation.', 1, 12, 'Team size pending sports committee confirmation', false, null, '6–7 Jan 2027 sports block; deadline pending confirmation', 'open', false, 'Listed under Sports (Boys) on official poster'),
  ('cricket-boys', 'Cricket (Boys)', 'Inter-Collegiate Championship', (select id from cats where slug = 'sports'), (select id from deps where code = 'SPORTS'), 'boys', 'Inter-collegiate Boys Cricket championship scheduled during the sports block (6–7 January 2027). Registration closes 28-12-2026 at 4:00 PM per official poster.', 1, 15, 'Team size pending sports committee confirmation', false, '2026-12-28T16:00:00+05:30', 'Last Date: 28-12-2026, Time: 4:00 PM (per official poster)', 'open', true, 'Listed under Sports (Boys) on official poster'),
  ('kabaddi-girls', 'Kabaddi (Girls)', 'Inter-Collegiate Championship', (select id from cats where slug = 'sports'), (select id from deps where code = 'SPORTS'), 'girls', 'Inter-collegiate Girls Kabaddi tournament scheduled during the sports block (6–7 January 2027). Team roster size pending confirmation.', 1, 12, 'Team size pending sports committee confirmation', false, null, '6–7 Jan 2027 sports block; deadline pending confirmation', 'open', false, 'Listed under Sports (Girls) on official poster'),
  ('throwball-girls', 'Throwball (Girls)', 'Inter-Collegiate Championship', (select id from cats where slug = 'sports'), (select id from deps where code = 'SPORTS'), 'girls', 'Inter-collegiate Girls Throwball tournament scheduled during the sports block (6–7 January 2027). Team roster size pending confirmation.', 1, 12, 'Team size pending sports committee confirmation', false, null, '6–7 Jan 2027 sports block; deadline pending confirmation', 'open', false, 'Listed under Sports (Girls) on official poster'),
  ('tennikoit-girls', 'Tennikoit (Girls)', 'Inter-Collegiate Championship', (select id from cats where slug = 'sports'), (select id from deps where code = 'SPORTS'), 'girls', 'Inter-collegiate Girls Tennikoit competition scheduled during the sports block (6–7 January 2027). Singles/doubles format pending confirmation.', 1, 2, 'Format pending sports committee confirmation', false, null, '6–7 Jan 2027 sports block; deadline pending confirmation', 'open', false, 'Listed under Sports (Girls) on official poster')
on conflict (slug) do nothing;

-- Schedules (only insert if empty to keep idempotent)
insert into public.event_schedules (schedule_date, track, title, category_label, start_time, end_time, venue, notes, is_confirmed, sort_order)
select v.schedule_date::date, v.track, v.title, v.category_label, null, null, null, v.notes, true, v.sort_order
from (values
  ('2027-01-06', 'sports', 'Inter-Collegiate Sports Championships — Day 1', 'Sports (Boys & Girls)', 'Exact match timings and grounds pending confirmation from Physical Education Dept.', 1),
  ('2027-01-07', 'sports', 'Inter-Collegiate Sports Championships — Day 2', 'Sports (Boys & Girls)', 'Final fixtures and venue details pending confirmation.', 2),
  ('2027-01-07', 'main', 'JUBILATION 2K27 — Festival Day 1', 'Technical & Inaugural', 'Detailed session slots pending confirmation by department coordinators.', 3),
  ('2027-01-08', 'main', 'JUBILATION 2K27 — Festival Day 2', 'Technical & Cultural', 'Cultural schedule begins 8th January 2027 per official poster. Timings TBA.', 4),
  ('2027-01-09', 'main', 'JUBILATION 2K27 — Festival Day 3', 'Technical, Cultural & Finale', 'Final day events and valedictory details pending confirmation.', 5)
) as v(schedule_date, track, title, category_label, notes, sort_order)
where not exists (select 1 from public.event_schedules where title = v.title);

-- Sponsors & Associations (with official extracted logo paths!)
insert into public.sponsors (name, subtitle, logo_url, display_group, sort_order) values
  ('Campx', 'Simplifying Campus Experience', '/logos/sponsors/campx.png', 'sponsor', 1),
  ('Acentrik Overseas Consultancy', null, '/logos/sponsors/acentrik.png', 'sponsor', 2),
  ('Sri Xperts Review Overseas Education', null, '/logos/sponsors/sri-xperts.png', 'sponsor', 3),
  ('LEO Global Overseas', null, '/logos/sponsors/leo-global.png', 'sponsor', 4),
  ('Across Abroad', null, '/logos/sponsors/across-abroad.png', 'sponsor', 5),
  ('Dhruva Overseas Consultants', null, '/logos/sponsors/dhruva-overseas.png', 'sponsor', 6),
  ('Elite Bridge', 'Overseas Education Consultants', '/logos/sponsors/elite-bridge.png', 'sponsor', 7),
  ('Unixperts', 'Study Abroad Consultants', '/logos/sponsors/unixperts.png', 'sponsor', 8),
  ('Zenkara', null, '/logos/sponsors/zenkara.png', 'sponsor', 9),
  ('Integrated Electronics', null, '/logos/sponsors/integrated-electronics.png', 'sponsor', 10),
  ('SJS Shopping Mall', 'Jewellery & Textiles', '/logos/sponsors/sjs-shopping-mall.png', 'sponsor', 11),
  ('CSI NEC', 'Computer Society of India Student Chapter', '/logos/associations/csi-nec.png', 'association', 1),
  ('SMAE', 'Society of Mechanical & Automotive Engineers', '/logos/associations/smae.png', 'association', 2),
  ('IETE', 'Electronics & Telecommunication Engineers', '/logos/associations/iete.png', 'association', 3),
  ('ISTE', 'Indian Society for Technical Education', '/logos/associations/iste.png', 'association', 4),
  ('IEI', 'The Institution of Engineers (India)', '/logos/associations/iei.png', 'association', 5),
  ('NEC ACM', 'ACM Student Chapter', '/logos/associations/nec-acm.png', 'association', 6),
  ('AIMS', 'Association of Indian Management Schools', '/logos/associations/aims.png', 'association', 7),
  ('ASME', 'Setting the Standard', '/logos/associations/asme.png', 'association', 8),
  ('IEEE PES', 'Power & Energy Society', '/logos/associations/ieee-pes.png', 'association', 9)
on conflict (name) do update set
  logo_url = excluded.logo_url,
  subtitle = excluded.subtitle,
  display_group = excluded.display_group,
  sort_order = excluded.sort_order;

insert into public.site_settings (key, value, description) values
  ('festival_identity', '{
    "name": "JUBILATION 2K27",
    "subtitle": "A National Level Technical, Cultural & Inter-Collegiate Sports Fest",
    "tagline": "BEYOND THE ORDINARY. INTO THE EXTRAORDINARY.",
    "main_dates_label": "7, 8 & 9 January 2027",
    "sports_dates_label": "6 & 7 January 2027",
    "cultural_dates_label": "8 & 9 January 2027",
    "start_iso": "2027-01-07T00:00:00+05:30",
    "end_iso": "2027-01-09T23:59:59+05:30",
    "timezone": "Asia/Kolkata"
  }'::jsonb, 'Core festival dates and branding metadata'),
  ('contact_info', '{
    "email": "jubilation2k27@nrtec.in",
    "phones": ["+91 9052808385", "+91 9160606045", "+91 8919448598"],
    "address": "Kotappakonda Road, Yellamanda (Post), Narasaraopet - 522601, Palnadu District, A.P.",
    "website": "https://www.nrtec.in",
    "nips_website": "https://www.nips.edu.in"
  }'::jsonb, 'Verified official poster contact information')
on conflict (key) do nothing;

-- Coordinators (idempotent by full_name + role_type)
insert into public.coordinators (full_name, role_type, designation, department_label, phone, phone_verified, notes, sort_order)
select v.full_name, v.role_type, v.designation, v.department_label, v.phone, v.phone_verified, v.notes, v.sort_order
from (values
  ('Sri. M.V. Koteswara Rao', 'chief_patron', 'Chairman, NEC Group', 'NEC Group', null, true, null, 1),
  ('Sri. M.S. Chakravarthi', 'patron', 'Vice-Chairman, NEC Group', 'NEC Group', null, true, null, 2),
  ('Sri. M. Ramesh Babu', 'patron', 'Secretary, NEC Group', 'NEC Group', null, true, null, 3),
  ('Dr. S. Venkateswarlu', 'co_patron', 'Principal, NEC', 'NEC', null, true, null, 4),
  ('Dr. J.N. Suresh Kumar', 'co_patron', 'Principal, NIPS', 'NIPS', null, true, null, 5),
  ('Dr. D. Suneel', 'co_patron', 'Vice-Principal, NEC', 'NEC', null, true, null, 6),
  ('Dr. K. Suresh Babu', 'convenor', 'Convenor', 'JUBILATION 2K27', '9052808385', true, null, 10),
  ('Dr. T. Anjaneyulu', 'co_convenor', 'Co-Convenor', 'JUBILATION 2K27', '9160606045', true, null, 11),
  ('Dr. Sk. Mohammed Jany', 'co_convenor', 'Co-Convenor', 'JUBILATION 2K27', '8919448598', true, null, 12),
  ('Mrs. M. Ramya Teja', 'co_convenor', 'Co-Convenor', 'JUBILATION 2K27', '9703119872', true, null, 13),
  ('Mr. L. Krishna Reddy', 'sports_contact', 'Physical Director (P.D)', 'Sports', '9949423671', true, null, 14),
  ('Sk. Khadeer', 'student_coordinator', 'Student Coordinator', 'MECH', '782291809', false, 'Verify digit count printed on poster (9 digits)', 20),
  ('A. Teja', 'student_coordinator', 'Student Coordinator', 'MECH', '9642842937', true, null, 21),
  ('Mr. Ch. Durga Prasad', 'student_coordinator', 'Student Coordinator', 'EEE', '8106718096', true, null, 22),
  ('T. Ayyappa', 'student_coordinator', 'Student Coordinator', 'Civil', '79993563424', false, 'Verify digit count printed on poster (11 digits)', 23),
  ('K.W. Sandeesh', 'student_coordinator', 'Student Coordinator', 'ECE', '9618730063', true, null, 24),
  ('K.V. Bhaskar Reddy', 'student_coordinator', 'Student Coordinator', 'ECE', '8106099527', true, null, 25),
  ('Ch. Sai Nadh', 'student_coordinator', 'Student Coordinator', 'CSE', '9398492792', true, null, 26),
  ('T.N. Venkata Sai', 'student_coordinator', 'Student Coordinator', 'CSE', '9640036038', true, null, 27),
  ('M. Harsha Vardhan', 'student_coordinator', 'Student Coordinator', 'IT', '7981847745', true, null, 28),
  ('T. Sai Krishna', 'student_coordinator', 'Student Coordinator', 'IT', '9014340739', true, null, 29),
  ('P. Arjun', 'student_coordinator', 'Student Coordinator', 'IT', '7569251827', true, null, 30),
  ('Sk. Maahi Showkath', 'student_coordinator', 'Student Coordinator', 'MBA', '7672098891', true, null, 31),
  ('Purnima', 'student_coordinator', 'Student Coordinator', 'Pharm.D (NIPS)', '733722587', false, 'Verify digit count printed on poster (9 digits)', 32),
  ('Bharath', 'student_coordinator', 'Student Coordinator', 'Pharm.D (NIPS)', '88851815888', false, 'Verify digit count printed on poster (11 digits)', 33)
) as v(full_name, role_type, designation, department_label, phone, phone_verified, notes, sort_order)
where not exists (
  select 1 from public.coordinators c where c.full_name = v.full_name and c.role_type = v.role_type
);

-- Explicit schema & table grants (required on newer Supabase Postgres 17 projects)
grant usage on schema public to anon, authenticated, service_role;

-- Service role (server-side API routes only): full access
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Public anon role: read-only catalog + safe lookup RPC ONLY (NO access to registrations/profiles/audit_logs)
revoke all on all tables in schema public from anon;
grant select on
  public.categories,
  public.departments,
  public.events,
  public.event_rules,
  public.event_schedules,
  public.coordinators,
  public.sponsors,
  public.announcements,
  public.site_settings
to anon;
grant execute on function public.lookup_registration_status(text, text) to anon, authenticated;

-- Authenticated role: RLS strictly restricts writes & private reads to authorized admins/organizers
grant select on
  public.categories,
  public.departments,
  public.events,
  public.event_rules,
  public.event_schedules,
  public.coordinators,
  public.sponsors,
  public.announcements,
  public.site_settings
to authenticated;
grant select, insert, update, delete on
  public.profiles,
  public.categories,
  public.departments,
  public.events,
  public.event_rules,
  public.event_schedules,
  public.coordinators,
  public.registrations,
  public.registration_members,
  public.sponsors,
  public.announcements,
  public.site_settings,
  public.audit_logs
to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- Reload PostgREST schema cache immediately
notify pgrst, 'reload schema';
