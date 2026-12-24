import { createClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "./config";

/**
 * Cookie-free public Supabase client for read-only catalog data (events, schedules).
 * Avoids calling `cookies()` from next/headers so Next.js can statically cache / ISR
 * public pages (/, /events, /schedule, /register, /sitemap.xml) on Vercel's Edge CDN
 * for instant responses even under 100–200+ simultaneous users.
 */
export function createPublicSupabaseClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    }
  );
}
