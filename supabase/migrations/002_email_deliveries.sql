-- =============================================================================
-- JUBILATION 2K27 — Migration 002: Automated Email Delivery Tracking
-- Non-destructive & idempotent (preserves all existing registration records).
--
-- HOW TO APPLY:
--   Open Supabase SQL Editor:
--   https://supabase.com/dashboard/project/tcdedgzgpgchsnzldxhv/sql/new
--   Paste this entire file and click "Run".
-- =============================================================================

create table if not exists public.email_deliveries (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations (id) on delete cascade,
  recipient_email text not null,
  email_type text not null default 'registration_confirmation' check (
    email_type in ('registration_confirmation')
  ),
  delivery_status text not null default 'pending' check (
    delivery_status in ('pending', 'processing', 'sent', 'failed')
  ),
  brevo_message_id text,
  attempt_count integer not null default 0 check (attempt_count >= 0),
  last_error text,
  last_attempted_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (registration_id, email_type)
);

create index if not exists idx_email_deliveries_status
  on public.email_deliveries (delivery_status, last_attempted_at);

create index if not exists idx_email_deliveries_registration
  on public.email_deliveries (registration_id);

drop trigger if exists set_email_deliveries_updated_at on public.email_deliveries;
create trigger set_email_deliveries_updated_at
  before update on public.email_deliveries
  for each row execute function public.handle_updated_at();

-- Atomic claim RPC to guarantee at-most-once concurrent sending.
-- Returns the claimed row ONLY to the caller that successfully transitioned it to 'processing'.
-- Returns 0 rows if already 'sent', actively 'processing', or max attempts exceeded.
create or replace function public.claim_email_delivery(
  p_registration_id uuid,
  p_recipient_email text,
  p_email_type text default 'registration_confirmation',
  p_max_attempts integer default 5,
  p_stale_seconds integer default 120
)
returns setof public.email_deliveries
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.email_deliveries;
begin
  -- Ensure row exists without racing
  insert into public.email_deliveries (
    registration_id,
    recipient_email,
    email_type,
    delivery_status
  )
  values (
    p_registration_id,
    lower(trim(p_recipient_email)),
    p_email_type,
    'pending'
  )
  on conflict (registration_id, email_type) do nothing;

  -- Atomically claim if pending, failed, or stale processing (and under max attempts)
  update public.email_deliveries ed
  set
    delivery_status = 'processing',
    attempt_count = ed.attempt_count + 1,
    last_attempted_at = timezone('utc', now()),
    last_error = null,
    recipient_email = lower(trim(p_recipient_email))
  where ed.registration_id = p_registration_id
    and ed.email_type = p_email_type
    and ed.attempt_count < p_max_attempts
    and (
      ed.delivery_status in ('pending', 'failed')
      or (
        ed.delivery_status = 'processing'
        and ed.last_attempted_at < timezone('utc', now()) - make_interval(secs => p_stale_seconds)
      )
    )
  returning ed.* into v_row;

  if found then
    return next v_row;
  end if;
  return;
end;
$$;

-- Row Level Security (strictly server/admin only)
alter table public.email_deliveries enable row level security;

drop policy if exists "Admins read email deliveries" on public.email_deliveries;
create policy "Admins read email deliveries"
  on public.email_deliveries
  for select
  using (public.is_admin_or_organizer());

drop policy if exists "Admins update email deliveries" on public.email_deliveries;
create policy "Admins update email deliveries"
  on public.email_deliveries
  for update
  using (public.is_admin_or_organizer())
  with check (public.is_admin_or_organizer());

-- Explicit Postgres 17 grants (no public anon access!)
revoke all on public.email_deliveries from anon;
revoke execute on function public.claim_email_delivery(uuid, text, text, integer, integer) from public, anon, authenticated;

grant all privileges on public.email_deliveries to service_role;
grant execute on function public.claim_email_delivery(uuid, text, text, integer, integer) to service_role;
grant select, update on public.email_deliveries to authenticated;

notify pgrst, 'reload schema';
