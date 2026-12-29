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
import { formatDepartmentName } from "@/lib/utils/format-dept";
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

    const seedBySlug = new Map(INITIAL_EVENTS.map((e) => [e.slug, e]));

    const mapped: FestivalEvent[] = data.map((row: Record<string, unknown>) => {
      const slug = String(row.slug);
      const seed = seedBySlug.get(slug);
      const cat = row.categories as { slug: FestivalEvent["categorySlug"]; name: string } | null;
      const dep = row.departments as { code: FestivalEvent["departmentCode"]; name: string } | null;
      const rulesRaw = (row.event_rules as Array<{ id: string; rule_text: string; is_confirmed: boolean }>) ?? [];

      return {
        id: String(row.id),
        slug,
        title: String(row.title),
        subtitle: row.subtitle ? String(row.subtitle) : seed?.subtitle ?? null,
        deptFestName: seed?.deptFestName ?? null,
        image: seed?.image ?? null,
        associationLabel: seed?.associationLabel ?? null,
        processSteps: seed?.processSteps ?? [],
        facultyCoordinators: seed?.facultyCoordinators ?? [],
        coordinatorNames: seed?.coordinatorNames ?? [],
        categorySlug: cat?.slug ?? seed?.categorySlug ?? "technical",
        categoryName: cat?.name ?? seed?.categoryName ?? "Technical",
        departmentCode: dep?.code ?? seed?.departmentCode ?? "CSE_IT_MCA",
        departmentName: formatDepartmentName(
          dep?.name ?? seed?.departmentName ?? "Department",
          dep?.code ?? seed?.departmentCode
        ),
        division: (row.division as FestivalEvent["division"]) ?? seed?.division ?? "open",
        shortDescription: seed?.shortDescription ?? String(row.short_description ?? ""),
        fullDescription: row.full_description ? String(row.full_description) : seed?.fullDescription ?? null,
        objectives: row.objectives ? String(row.objectives) : seed?.objectives ?? null,
        eligibility: row.eligibility ? String(row.eligibility) : seed?.eligibility ?? null,
        teamSizeMin: Number(row.team_size_min ?? seed?.teamSizeMin ?? 1),
        teamSizeMax: Number(row.team_size_max ?? seed?.teamSizeMax ?? 1),
        teamSizeLabel: String(row.team_size_label ?? seed?.teamSizeLabel ?? "Pending confirmation"),
        teamSizeConfirmed: Boolean(row.team_size_confirmed ?? seed?.teamSizeConfirmed),
        registrationFee: row.registration_fee !== null ? Number(row.registration_fee) : seed?.registrationFee ?? null,
        feeStatus: (row.fee_status !== "pending" ? row.fee_status : seed?.feeStatus ?? "pending") as FestivalEvent["feeStatus"],
        prizeDetails: row.prize_details ? String(row.prize_details) : seed?.prizeDetails ?? null,
        prizeStatus: (row.prize_status !== "pending" ? row.prize_status : seed?.prizeStatus ?? "pending") as FestivalEvent["prizeStatus"],
        eventDate: row.event_date ? String(row.event_date) : seed?.eventDate ?? null,
        eventDateLabel: row.event_date
          ? normalizeDateLabel(String(row.event_date))
          : seed?.eventDateLabel ?? "7 January 2027",
        reportingTime: row.reporting_time ? String(row.reporting_time) : "9:30 AM – 4:00 PM",
        venue: row.venue ? String(row.venue) : "Registration desks of respective branches",
        registrationDeadline: row.registration_deadline ? String(row.registration_deadline) : seed?.registrationDeadline ?? null,
        registrationDeadlineNote:
          (cat?.slug ?? seed?.categorySlug) === "sports"
            ? "Registrations closed (28 Dec 2026 deadline passed)"
            : String(seed?.registrationDeadlineNote ?? row.registration_deadline_note ?? "9:30 AM – 4:00 PM · Registration desks of respective branches"),
        maxCapacity: row.max_capacity !== null ? Number(row.max_capacity) : null,
        registrationStatus:
          (cat?.slug ?? seed?.categorySlug) === "sports"
            ? "closed"
            : ((row.registration_status as FestivalEvent["registrationStatus"]) ?? "open"),
        isFeatured: Boolean(row.is_featured),
        isPublished: Boolean(row.is_published),
        posterSourceNote: row.poster_source_note ? String(row.poster_source_note) : seed?.posterSourceNote ?? null,
        rules:
          rulesRaw.length > 0
            ? rulesRaw.map((r) => ({
                id: r.id,
                ruleText: r.rule_text,
                isConfirmed: r.is_confirmed,
              }))
            : seed?.rules ?? [],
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

    return data.map((row) => {
      const scheduleDate = String(row.schedule_date);
      const track = row.track as ScheduleItem["track"];

      // Keep Jan 8 cultural showcase & Jan 9 wrap-up aligned with latest organizer instructions
      if (scheduleDate === "2027-01-08" && track !== "sports") {
        return {
          id: String(row.id),
          scheduleDate,
          dateLabel: normalizeDateLabel(scheduleDate),
          dayLabel: "Cultural Day",
          track,
          title: "Cultural Showcase — Singing, Dancing & Stage Arts",
          categoryLabel: "Conducted by College · Daytime",
          startTime: row.start_time ? String(row.start_time) : "9:30 AM",
          endTime: row.end_time ? String(row.end_time) : "4:00 PM",
          venue: row.venue ? String(row.venue) : "Registration desks of respective branches",
          notes:
            "Singing, dancing, music, and stage performances conducted by our college during the daytime.",
          isConfirmed: Boolean(row.is_confirmed),
        };
      }

      if (scheduleDate === "2027-01-09" && track !== "sports") {
        return {
          id: String(row.id),
          scheduleDate,
          dateLabel: normalizeDateLabel(scheduleDate),
          dayLabel: "Final Wrap-Up",
          track,
          title: "Grand Surprise & Final Wrap-Up",
          categoryLabel: "Closing & Wrap-Up",
          startTime: row.start_time ? String(row.start_time) : "9:30 AM",
          endTime: row.end_time ? String(row.end_time) : "4:00 PM",
          venue: row.venue ? String(row.venue) : "Registration desks of respective branches",
          notes:
            "A special surprise moment followed by the grand final wrap-up of JUBILATION 2K27.",
          isConfirmed: Boolean(row.is_confirmed),
        };
      }

      return {
        id: String(row.id),
        scheduleDate,
        dateLabel: normalizeDateLabel(scheduleDate),
        dayLabel:
          track === "sports"
            ? "Sports Track"
            : track === "cultural"
              ? "Cultural Day"
              : "Technical Day",
        track,
        title: String(row.title),
        categoryLabel: String(row.category_label ?? "General"),
        startTime: row.start_time ? String(row.start_time) : "9:30 AM",
        endTime: row.end_time ? String(row.end_time) : "4:00 PM",
        venue: row.venue ? String(row.venue) : "Registration desks of respective branches",
        notes:
          track === "sports"
            ? `${String(row.notes ?? "").replace(/Ground timings updated soon\.|Exact slots updated soon\./gi, "").trim()} Registrations closed.`.trim()
            : String(row.notes ?? "").replaceAll("CSE/IT/MCA", "CSE/IT/ET/MCA").replace(/Venues & timings updated soon\./gi, "").trim(),
        isConfirmed: Boolean(row.is_confirmed),
      };
    });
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
