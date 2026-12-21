import { NextRequest, NextResponse } from "next/server";
import { lookupSchema } from "@/lib/validations/registration";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = checkRateLimit(`lookup:${ip}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many lookup attempts. Please try again shortly." },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = lookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Provide both your reference code and registered email." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Registration lookup requires Supabase configuration in environment variables.",
      },
      { status: 503 }
    );
  }

  const { data, error } = await supabase.rpc("lookup_registration_status", {
    p_reference_code: parsed.data.referenceCode,
    p_email: parsed.data.email,
  });

  if (error) {
    return NextResponse.json(
      { error: "Unable to query registration status." },
      { status: 500 }
    );
  }

  if (!data || data.length === 0) {
    return NextResponse.json(
      { error: "No matching registration found for that reference code and email." },
      { status: 404 }
    );
  }

  return NextResponse.json({ registration: data[0] });
}
