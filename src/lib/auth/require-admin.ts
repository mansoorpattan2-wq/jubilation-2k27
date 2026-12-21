import "server-only";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export interface VerifiedAdmin {
  id: string;
  email: string;
  fullName: string;
  role: "super_admin" | "admin" | "organizer";
}

export async function getVerifiedAdmin(): Promise<{
  configured: boolean;
  admin: VerifiedAdmin | null;
}> {
  if (!isSupabaseConfigured()) {
    return { configured: false, admin: null };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { configured: false, admin: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true, admin: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, role")
    .eq("id", user.id)
    .single();

  if (
    !profile ||
    !["super_admin", "admin", "organizer"].includes(profile.role)
  ) {
    return { configured: true, admin: null };
  }

  return {
    configured: true,
    admin: {
      id: profile.id,
      email: profile.email,
      fullName: profile.full_name || profile.email,
      role: profile.role as VerifiedAdmin["role"],
    },
  };
}
