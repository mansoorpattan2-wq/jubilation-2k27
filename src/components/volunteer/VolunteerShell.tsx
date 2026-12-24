"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { History, LayoutGrid, LogOut, QrCode } from "lucide-react";
import { JubilationWordmark } from "@/components/brand/JubilationLogo";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";

const navItems = [
  { label: "Dashboard", href: "/volunteer/dashboard", Icon: LayoutGrid },
  { label: "Scanner", href: "/volunteer/scanner", Icon: QrCode },
  { label: "History", href: "/volunteer/history", Icon: History },
];

export function VolunteerShell({
  children,
  volunteerName,
  volunteerRole,
}: {
  children: React.ReactNode;
  volunteerName: string;
  volunteerRole: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    router.push("/volunteer/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#120619] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#17091F]/95 px-4 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <Link href="/volunteer/dashboard">
            <JubilationWordmark compact />
          </Link>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border border-brand-gold/30 bg-brand-gold/10 px-2.5 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-gold sm:inline-block">
              {volunteerRole === "volunteer" ? "Student Coordinator" : volunteerRole} &middot; {volunteerName}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 px-3 text-xs text-red-300 hover:bg-red-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-6 sm:px-6 sm:pb-12">
        {children}
      </main>

      {/* Thumb-friendly bottom mobile navigation bar */}
      <nav
        aria-label="Student coordinator navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#17091F]/95 px-4 py-2 backdrop-blur-xl"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-xl py-2 font-display text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
                  active
                    ? "bg-brand-orange/20 text-brand-gold"
                    : "text-ink-secondary hover:text-white"
                )}
              >
                <item.Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
