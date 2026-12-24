import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VolunteerShell } from "@/components/volunteer/VolunteerShell";
import { getVerifiedVolunteer } from "@/lib/auth/require-volunteer";

export const dynamic = "force-dynamic";

export default async function VolunteerProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { configured, volunteer } = await getVerifiedVolunteer();

  if (!configured || !volunteer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#120619] p-6 text-center">
        <div className="w-full max-w-md rounded-[24px] border border-white/15 bg-[#1e0b2a] p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-brand-orange/40 bg-brand-orange/15 text-brand-gold">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-5 font-heading text-2xl font-bold text-white">
            Coordinator Access Required
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            Sign in with an authorized student coordinator or administrator account. Self-registration is disabled.
          </p>
          <div className="mt-6 flex flex-col gap-3">
            <Button asChild variant="primary" size="md">
              <Link href="/volunteer/login">Student Coordinator Sign In</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/">Back to Public Website</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <VolunteerShell
      volunteerName={volunteer.fullName}
      volunteerRole={volunteer.role}
    >
      {children}
    </VolunteerShell>
  );
}
