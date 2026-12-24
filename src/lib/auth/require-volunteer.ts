import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export interface VerifiedVolunteer {
  id: string;
  email: string;
  fullName: string;
  role: "super_admin" | "admin" | "organizer" | "volunteer";
  isAdmin: boolean;
  assignedEventIds: string[];
}

export async function getVerifiedVolunteer(): Promise<{
  configured: boolean;
  volunteer: VerifiedVolunteer | null;
}> {
  if (!isSupabaseConfigured()) {
    return { configured: false, volunteer: null };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { configured: false, volunteer: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true, volunteer: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("id", user.id)
    .single();

  if (
    !profile ||
    !["super_admin", "admin", "organizer", "volunteer"].includes(profile.role)
  ) {
    return { configured: true, volunteer: null };
  }

  const isAdmin = ["super_admin", "admin", "organizer"].includes(profile.role);

  let assignedEventIds: string[] = [];
  const adminDb = createAdminSupabaseClient();

  if (adminDb) {
    if (isAdmin) {
      const { data: allEvents } = await adminDb
        .from("events")
        .select("id")
        .eq("is_published", true);
      assignedEventIds = (allEvents ?? []).map((e) => String(e.id));
    } else {
      const { data: assignments } = await adminDb
        .from("event_volunteers")
        .select("event_id")
        .eq("volunteer_user_id", user.id)
        .eq("assignment_status", "active");
      assignedEventIds = (assignments ?? []).map((a) => String(a.event_id));
    }
  }

  return {
    configured: true,
    volunteer: {
      id: profile.id,
      email: profile.email,
      fullName: profile.full_name || profile.email,
      role: profile.role as VerifiedVolunteer["role"],
      isAdmin,
      assignedEventIds,
    },
  };
}
