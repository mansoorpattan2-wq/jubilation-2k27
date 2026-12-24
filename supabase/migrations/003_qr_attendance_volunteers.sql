-- =============================================================================
-- JUBILATION 2K27 — Migration 003: QR Attendance & Volunteer Management System
-- Non-destructive & idempotent. Preserves all existing registrations, members,
-- confirmation emails, events, coordinators, and audit logs.
--
-- HOW TO APPLY:
--   Open Supabase SQL Editor:
--   https://supabase.com/dashboard/project/tcdedgzgpgchsnzldxhv/sql/new
--   Paste this entire file and click "Run".
-- =============================================================================

-- 1. Extend profiles.role check constraint cleanly to support 'volunteer'
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('super_admin', 'admin', 'organizer', 'volunteer', 'viewer'));

-- 2. EVENT VOLUNTEERS (assign authenticated volunteers to specific events)
create table if not exists public.event_volunteers (
  id uuid primary key default gen_random_uuid(),
  volunteer_user_id uuid not null references auth.users (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  assignment_status text not null default 'active' check (assignment_status in ('active', 'inactive')),
  assigned_by uuid references auth.users (id) on delete set null,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (volunteer_user_id, event_id)
);

-- Helper: check if authenticated user is actively assigned to a specific event (or is admin/organizer)
-- Defined AFTER public.event_volunteers because language sql validates references at creation time.
create or replace function public.is_volunteer_assigned_to_event(p_event_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (
    public.is_admin_or_organizer()
    or exists (
      select 1
      from public.event_volunteers ev
      join public.profiles p on p.id = ev.volunteer_user_id
      where ev.volunteer_user_id = auth.uid()
        and ev.event_id = p_event_id
        and ev.assignment_status = 'active'
        and p.role in ('volunteer', 'organizer', 'admin', 'super_admin')
    )
  );
$$;

create index if not exists idx_event_volunteers_user
  on public.event_volunteers (volunteer_user_id, assignment_status);
create index if not exists idx_event_volunteers_event
  on public.event_volunteers (event_id, assignment_status);

drop trigger if exists set_event_volunteers_updated_at on public.event_volunteers;
create trigger set_event_volunteers_updated_at
  before update on public.event_volunteers
  for each row execute function public.handle_updated_at();

-- 3. PARTICIPANT QR TICKETS (stores SHA-256 token_hash ONLY — NEVER raw secrets!)
create table if not exists public.participant_qr_tickets (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations (id) on delete cascade,
  member_id uuid references public.registration_members (id) on delete cascade,
  participant_key text not null, -- 'lead' or registration_members.id::text
  participant_name text not null,
  participant_role text not null default 'lead' check (participant_role in ('lead', 'member')),
  event_id uuid not null references public.events (id) on delete restrict,
  token_hash text not null unique, -- SHA-256 hex digest of cryptographically random token
  token_hint text not null default '', -- non-secret 4-char visual reference
  status text not null default 'active' check (status in ('active', 'revoked')),
  issued_at timestamptz not null default timezone('utc', now()),
  revoked_at timestamptz,
  revoked_by uuid references auth.users (id) on delete set null,
  revoke_reason text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Enforce AT MOST ONE ACTIVE ticket per participant per event!
create unique index if not exists idx_qr_tickets_one_active_per_participant
  on public.participant_qr_tickets (registration_id, event_id, participant_key)
  where status = 'active';

create index if not exists idx_qr_tickets_event
  on public.participant_qr_tickets (event_id, status);
create index if not exists idx_qr_tickets_registration
  on public.participant_qr_tickets (registration_id);

drop trigger if exists set_participant_qr_tickets_updated_at on public.participant_qr_tickets;
create trigger set_participant_qr_tickets_updated_at
  before update on public.participant_qr_tickets
  for each row execute function public.handle_updated_at();

-- 4. QR EMAIL DELIVERIES (strictly SEPARATE from registration confirmation email_deliveries!)
create table if not exists public.qr_email_deliveries (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null unique references public.registrations (id) on delete cascade,
  recipient_email text not null,
  ticket_count integer not null default 1 check (ticket_count >= 1),
  delivery_status text not null default 'pending' check (
    delivery_status in ('pending', 'processing', 'sent', 'failed')
  ),
  brevo_message_id text,
  attempt_count integer not null default 0 check (attempt_count >= 0),
  last_error text,
  last_attempted_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_qr_email_deliveries_status
  on public.qr_email_deliveries (delivery_status, last_attempted_at);

drop trigger if exists set_qr_email_deliveries_updated_at on public.qr_email_deliveries;
create trigger set_qr_email_deliveries_updated_at
  before update on public.qr_email_deliveries
  for each row execute function public.handle_updated_at();

-- Atomic claim RPC for QR email delivery (prevents concurrent duplicate QR emails)
create or replace function public.claim_qr_email_delivery(
  p_registration_id uuid,
  p_recipient_email text,
  p_ticket_count integer default 1,
  p_max_attempts integer default 5,
  p_stale_seconds integer default 120,
  p_force_resend boolean default false
)
returns setof public.qr_email_deliveries
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.qr_email_deliveries;
begin
  insert into public.qr_email_deliveries (
    registration_id,
    recipient_email,
    ticket_count,
    delivery_status
  )
  values (
    p_registration_id,
    lower(trim(p_recipient_email)),
    greatest(1, p_ticket_count),
    'pending'
  )
  on conflict (registration_id) do nothing;

  update public.qr_email_deliveries qd
  set
    delivery_status = 'processing',
    attempt_count = qd.attempt_count + 1,
    ticket_count = greatest(1, p_ticket_count),
    recipient_email = lower(trim(p_recipient_email)),
    last_attempted_at = timezone('utc', now()),
    last_error = null
  where qd.registration_id = p_registration_id
    and (
      p_force_resend = true
      or (
        qd.attempt_count < p_max_attempts
        and (
          qd.delivery_status in ('pending', 'failed')
          or (
            qd.delivery_status = 'processing'
            and qd.last_attempted_at < timezone('utc', now()) - make_interval(secs => p_stale_seconds)
          )
        )
      )
    )
  returning qd.* into v_row;

  if found then
    return next v_row;
  end if;
  return;
end;
$$;

-- 5. ATTENDANCE RECORDS (strict unique check-in per participant per event!)
create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  qr_ticket_id uuid references public.participant_qr_tickets (id) on delete set null,
  registration_id uuid not null references public.registrations (id) on delete restrict,
  member_id uuid references public.registration_members (id) on delete restrict,
  participant_key text not null, -- 'lead' or registration_members.id::text
  participant_name text not null,
  event_id uuid not null references public.events (id) on delete restrict,
  volunteer_user_id uuid references auth.users (id) on delete set null,
  checked_in_at timestamptz not null default timezone('utc', now()),
  check_in_method text not null default 'qr' check (check_in_method in ('qr', 'manual', 'admin_correction')),
  status text not null default 'present' check (status in ('present', 'reverted_by_admin')),
  correction_reason text,
  corrected_by uuid references auth.users (id) on delete set null,
  corrected_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (event_id, registration_id, participant_key)
);

create index if not exists idx_attendance_event_status
  on public.attendance_records (event_id, status);
create index if not exists idx_attendance_volunteer
  on public.attendance_records (volunteer_user_id, checked_in_at desc);
create index if not exists idx_attendance_registration
  on public.attendance_records (registration_id);

drop trigger if exists set_attendance_records_updated_at on public.attendance_records;
create trigger set_attendance_records_updated_at
  before update on public.attendance_records
  for each row execute function public.handle_updated_at();

-- Atomic QR check-in RPC (race-condition proof even under simultaneous dual scans!)
create or replace function public.atomic_check_in_by_ticket(
  p_token_hash text,
  p_scanner_event_id uuid,
  p_volunteer_user_id uuid,
  p_is_admin boolean default false,
  p_method text default 'qr'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket public.participant_qr_tickets%rowtype;
  v_event public.events%rowtype;
  v_reg public.registrations%rowtype;
  v_existing public.attendance_records%rowtype;
  v_inserted public.attendance_records%rowtype;
  v_assigned boolean := false;
begin
  select * into v_ticket
  from public.participant_qr_tickets
  where token_hash = p_token_hash
  limit 1;

  if not found then
    return jsonb_build_object('outcome', 'invalid_ticket', 'message', 'Ticket not found or invalid QR code.');
  end if;

  if v_ticket.status = 'revoked' then
    return jsonb_build_object('outcome', 'revoked_ticket', 'message', 'This QR ticket has been revoked.');
  end if;

  select * into v_event from public.events where id = v_ticket.event_id limit 1;
  select * into v_reg from public.registrations where id = v_ticket.registration_id limit 1;

  if p_scanner_event_id is not null and v_ticket.event_id <> p_scanner_event_id then
    return jsonb_build_object(
      'outcome', 'wrong_event',
      'message', 'Ticket belongs to a different event.',
      'ticketEventTitle', coalesce(v_event.title, 'Another Event')
    );
  end if;

  if p_is_admin then
    v_assigned := true;
  else
    select exists (
      select 1
      from public.event_volunteers ev
      join public.profiles p on p.id = ev.volunteer_user_id
      where ev.volunteer_user_id = p_volunteer_user_id
        and ev.event_id = v_ticket.event_id
        and ev.assignment_status = 'active'
        and p.role in ('volunteer', 'organizer', 'admin', 'super_admin')
    ) into v_assigned;
  end if;

  if not v_assigned then
    return jsonb_build_object(
      'outcome', 'unauthorized',
      'message', 'You are not assigned to check in participants for this event.'
    );
  end if;

  -- Attempt atomic insert; ON CONFLICT guarantees only ONE concurrent scan wins
  insert into public.attendance_records (
    qr_ticket_id,
    registration_id,
    member_id,
    participant_key,
    participant_name,
    event_id,
    volunteer_user_id,
    check_in_method,
    status
  )
  values (
    v_ticket.id,
    v_ticket.registration_id,
    v_ticket.member_id,
    v_ticket.participant_key,
    v_ticket.participant_name,
    v_ticket.event_id,
    p_volunteer_user_id,
    p_method,
    'present'
  )
  on conflict (event_id, registration_id, participant_key) do nothing
  returning * into v_inserted;

  if found then
    return jsonb_build_object(
      'outcome', 'checked_in',
      'attendanceId', v_inserted.id,
      'participantName', v_ticket.participant_name,
      'participantRole', v_ticket.participant_role,
      'referenceCode', v_reg.reference_code,
      'teamName', v_reg.team_name,
      'eventId', v_ticket.event_id,
      'eventTitle', coalesce(v_event.title, ''),
      'checkedInAt', v_inserted.checked_in_at
    );
  end if;

  -- Already exists — return original check-in timestamp honestly
  select * into v_existing
  from public.attendance_records
  where event_id = v_ticket.event_id
    and registration_id = v_ticket.registration_id
    and participant_key = v_ticket.participant_key
  limit 1;

  if v_existing.status = 'reverted_by_admin' then
    update public.attendance_records
    set
      status = 'present',
      checked_in_at = timezone('utc', now()),
      volunteer_user_id = p_volunteer_user_id,
      check_in_method = p_method,
      qr_ticket_id = v_ticket.id
    where id = v_existing.id
    returning * into v_existing;

    return jsonb_build_object(
      'outcome', 'checked_in',
      'attendanceId', v_existing.id,
      'participantName', v_ticket.participant_name,
      'participantRole', v_ticket.participant_role,
      'referenceCode', v_reg.reference_code,
      'teamName', v_reg.team_name,
      'eventId', v_ticket.event_id,
      'eventTitle', coalesce(v_event.title, ''),
      'checkedInAt', v_existing.checked_in_at
    );
  end if;

  return jsonb_build_object(
    'outcome', 'already_checked_in',
    'participantName', v_ticket.participant_name,
    'participantRole', v_ticket.participant_role,
    'referenceCode', v_reg.reference_code,
    'teamName', v_reg.team_name,
    'eventId', v_ticket.event_id,
    'eventTitle', coalesce(v_event.title, ''),
    'checkedInAt', v_existing.checked_in_at
  );
end;
$$;

-- Enable RLS on all new sensitive tables
alter table public.event_volunteers enable row level security;
alter table public.participant_qr_tickets enable row level security;
alter table public.qr_email_deliveries enable row level security;
alter table public.attendance_records enable row level security;

-- RLS Policies: event_volunteers
drop policy if exists "Volunteers view own assignments" on public.event_volunteers;
create policy "Volunteers view own assignments" on public.event_volunteers
  for select using (volunteer_user_id = auth.uid() or public.is_admin_or_organizer());
drop policy if exists "Admins manage volunteer assignments" on public.event_volunteers;
create policy "Admins manage volunteer assignments" on public.event_volunteers
  for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

-- RLS Policies: participant_qr_tickets
drop policy if exists "Admins manage qr tickets" on public.participant_qr_tickets;
create policy "Admins manage qr tickets" on public.participant_qr_tickets
  for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

-- RLS Policies: qr_email_deliveries
drop policy if exists "Admins read qr email deliveries" on public.qr_email_deliveries;
create policy "Admins read qr email deliveries" on public.qr_email_deliveries
  for select using (public.is_admin_or_organizer());
drop policy if exists "Admins update qr email deliveries" on public.qr_email_deliveries;
create policy "Admins update qr email deliveries" on public.qr_email_deliveries
  for update using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

-- RLS Policies: attendance_records
drop policy if exists "Assigned volunteers read event attendance" on public.attendance_records;
create policy "Assigned volunteers read event attendance" on public.attendance_records
  for select using (public.is_volunteer_assigned_to_event(event_id));
drop policy if exists "Admins manage attendance records" on public.attendance_records;
create policy "Admins manage attendance records" on public.attendance_records
  for all using (public.is_admin_or_organizer()) with check (public.is_admin_or_organizer());

-- Explicit Postgres 17 grants (NO public anon access to any attendance/QR/volunteer table or RPC!)
revoke all on public.event_volunteers from anon;
revoke all on public.participant_qr_tickets from anon;
revoke all on public.qr_email_deliveries from anon;
revoke all on public.attendance_records from anon;
revoke execute on function public.claim_qr_email_delivery(uuid, text, integer, integer, integer, boolean) from public, anon, authenticated;
revoke execute on function public.atomic_check_in_by_ticket(text, uuid, uuid, boolean, text) from public, anon, authenticated;

grant all privileges on public.event_volunteers to service_role;
grant all privileges on public.participant_qr_tickets to service_role;
grant all privileges on public.qr_email_deliveries to service_role;
grant all privileges on public.attendance_records to service_role;
grant execute on function public.claim_qr_email_delivery(uuid, text, integer, integer, integer, boolean) to service_role;
grant execute on function public.atomic_check_in_by_ticket(text, uuid, uuid, boolean, text) to service_role;

grant select, insert, update, delete on public.event_volunteers to authenticated;
grant select, insert, update, delete on public.participant_qr_tickets to authenticated;
grant select, update on public.qr_email_deliveries to authenticated;
grant select, insert, update, delete on public.attendance_records to authenticated;
grant execute on function public.is_volunteer_assigned_to_event(uuid) to authenticated;

notify pgrst, 'reload schema';
