import { unstable_cache } from "next/cache";
import {
  CATEGORIES,
  COORDINATORS,
  DEPARTMENTS,
  INITIAL_EVENTS,
  INITIAL_SCHEDULES,
  SPONSORS,
} from "@/data/festival-data";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import type { FestivalEvent, ScheduleItem } from "@/types/festival";

function normalizeDateLabel(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00+05:30`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  })
    .format(parsed)
    .toUpperCase();
}

async function loadFestivalEventsUncached(): Promise<{
  events: FestivalEvent[];
  source: "supabase" | "poster_seed";
}> {
  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) {
      return { events: INITIAL_EVENTS, source: "poster_seed" };
    }

    const { data, error } = await supabase
      .from("events")
      .select(
        `
        id, slug, title, subtitle, division, short_description, full_description,
        objectives, eligibility, team_size_min, team_size_max, team_size_label,
        team_size_confirmed, registration_fee, fee_status, prize_details,
        prize_status, event_date, reporting_time, venue, registration_deadline,
        registration_deadline_note, max_capacity, registration_status,
        is_featured, is_published, poster_source_note,
        categories:category_id (slug, name),
        departments:department_id (code, name),
        event_rules (id, rule_text, is_confirmed)
      `
      )
      .eq("is_published", true)
      .eq("is_archived", false)
      .order("title", { ascending: true });

    if (error || !data || data.length === 0) {
      return { events: INITIAL_EVENTS, source: "poster_seed" };
    }

    const mapped: FestivalEvent[] = data.map((row: Record<string, unknown>) => {
      const cat = row.categories as { slug: FestivalEvent["categorySlug"]; name: string } | null;
      const dep = row.departments as { code: FestivalEvent["departmentCode"]; name: string } | null;
      const rulesRaw = (row.event_rules as Array<{ id: string; rule_text: string; is_confirmed: boolean }>) ?? [];

      return {
        id: String(row.id),
        slug: String(row.slug),
        title: String(row.title),
        subtitle: row.subtitle ? String(row.subtitle) : null,
        categorySlug: cat?.slug ?? "technical",
        categoryName: cat?.name ?? "Technical",
        departmentCode: dep?.code ?? "CSE_IT_MCA",
        departmentName: dep?.name ?? "Department",
        division: (row.division as FestivalEvent["division"]) ?? "open",
        shortDescription: String(row.short_description ?? ""),
        fullDescription: row.full_description ? String(row.full_description) : null,
        objectives: row.objectives ? String(row.objectives) : null,
        eligibility: row.eligibility ? String(row.eligibility) : null,
        teamSizeMin: Number(row.team_size_min ?? 1),
        teamSizeMax: Number(row.team_size_max ?? 1),
        teamSizeLabel: String(row.team_size_label ?? "Pending confirmation"),
        teamSizeConfirmed: Boolean(row.team_size_confirmed),
        registrationFee: row.registration_fee !== null ? Number(row.registration_fee) : null,
        feeStatus: (row.fee_status as FestivalEvent["feeStatus"]) ?? "pending",
        prizeDetails: row.prize_details ? String(row.prize_details) : null,
        prizeStatus: (row.prize_status as FestivalEvent["prizeStatus"]) ?? "pending",
        eventDate: row.event_date ? String(row.event_date) : null,
        eventDateLabel: row.event_date ? normalizeDateLabel(String(row.event_date)) : "7–9 Jan 2027 (TBA)",
        reportingTime: row.reporting_time ? String(row.reporting_time) : null,
        venue: row.venue ? String(row.venue) : null,
        registrationDeadline: row.registration_deadline ? String(row.registration_deadline) : null,
        registrationDeadlineNote: String(row.registration_deadline_note ?? "Pending organizer confirmation"),
        maxCapacity: row.max_capacity !== null ? Number(row.max_capacity) : null,
        registrationStatus: (row.registration_status as FestivalEvent["registrationStatus"]) ?? "open",
        isFeatured: Boolean(row.is_featured),
        isPublished: Boolean(row.is_published),
        posterSourceNote: row.poster_source_note ? String(row.poster_source_note) : null,
        rules: rulesRaw.map((r) => ({
          id: r.id,
          ruleText: r.rule_text,
          isConfirmed: r.is_confirmed,
        })),
      };
    });

    return { events: mapped, source: "supabase" };
  } catch {
    return { events: INITIAL_EVENTS, source: "poster_seed" };
  }
}

export const getFestivalEvents = unstable_cache(
  loadFestivalEventsUncached,
  ["festival-events-catalog"],
  { revalidate: 120, tags: ["events"] }
);

export async function getEventBySlug(slug: string): Promise<FestivalEvent | null> {
  const { events } = await getFestivalEvents();
  return events.find((event) => event.slug === slug) ?? null;
}

async function loadFestivalSchedulesUncached(): Promise<ScheduleItem[]> {
  try {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return INITIAL_SCHEDULES;

    const { data, error } = await supabase
      .from("event_schedules")
      .select("*")
      .eq("is_published", true)
      .order("schedule_date", { ascending: true })
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) return INITIAL_SCHEDULES;

    return data.map((row) => ({
      id: String(row.id),
      scheduleDate: String(row.schedule_date),
      dateLabel: normalizeDateLabel(String(row.schedule_date)),
      dayLabel: row.track === "sports" ? "Sports Track" : row.track === "cultural" ? "Cultural Track" : "Festival Track",
      track: row.track as ScheduleItem["track"],
      title: String(row.title),
      categoryLabel: String(row.category_label ?? "General"),
      startTime: row.start_time ? String(row.start_time) : null,
      endTime: row.end_time ? String(row.end_time) : null,
      venue: row.venue ? String(row.venue) : null,
      notes: String(row.notes ?? ""),
      isConfirmed: Boolean(row.is_confirmed),
    }));
  } catch {
    return INITIAL_SCHEDULES;
  }
}

export const getFestivalSchedules = unstable_cache(
  loadFestivalSchedulesUncached,
  ["festival-schedules-catalog"],
  { revalidate: 120, tags: ["schedules"] }
);

export function getCategories() {
  return CATEGORIES;
}

export function getDepartments() {
  return DEPARTMENTS;
}

export function getCoordinators() {
  return COORDINATORS;
}

export function getSponsors() {
  return SPONSORS;
}
