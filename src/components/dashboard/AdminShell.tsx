"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  ClipboardList,
  ImageIcon,
  LayoutDashboard,
  LogOut,
  Megaphone,
  QrCode,
  Settings,
  Shield,
  Sparkles,
  UserCheck,
  UserCog,
  Users,
} from "lucide-react";
import { JubilationWordmark } from "@/components/brand/JubilationLogo";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils/cn";

const sidebarLinks = [
  { label: "Overview", href: "/admin", Icon: LayoutDashboard },
  { label: "Events", href: "/admin/events", Icon: Sparkles },
  { label: "Registrations", href: "/admin/registrations", Icon: ClipboardList },
  { label: "Attendance", href: "/admin/attendance", Icon: UserCheck },
  { label: "QR Tickets", href: "/admin/tickets", Icon: QrCode },
  { label: "Event Coordinators", href: "/admin/volunteers", Icon: Shield },
  { label: "Schedule", href: "/admin/schedule", Icon: CalendarClock },
  { label: "Departments", href: "/admin/settings?tab=departments", Icon: Building2 },
  { label: "Coordinators", href: "/admin/settings?tab=coordinators", Icon: UserCog },
  { label: "Announcements", href: "/admin/settings?tab=announcements", Icon: Megaphone },
  { label: "Media", href: "/admin/settings?tab=media", Icon: ImageIcon },
  { label: "Website Settings", href: "/admin/settings", Icon: Settings },
];

export function AdminShell({
  children,
  adminEmail,
  adminRole,
}: {
  children: React.ReactNode;
  adminEmail: string;
  adminRole: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-[#120619]">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#17091F] lg:flex">
        <div className="border-b border-white/10 px-6 py-5">
          <Link href="/" className="block">
            <JubilationWordmark compact />
          </Link>
          <span className="mt-2 inline-block rounded-full border border-brand-gold/35 bg-brand-gold/10 px-2.5 py-0.5 font-display text-[9px] font-semibold uppercase tracking-[0.18em] text-brand-gold">
            Organizer Console
          </span>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
          {sidebarLinks.map((item) => {
            const baseHref = item.href.split("?")[0];
            const isActive =
              baseHref === "/admin"
                ? pathname === "/admin"
                : pathname === baseHref && !item.href.includes("?");
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-brand-purple/30 text-white"
                    : "text-ink-secondary hover:bg-white/[0.05] hover:text-white"
                )}
              >
                <item.Icon className="h-4 w-4 shrink-0 text-brand-gold/80" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
            <div className="truncate text-xs font-semibold text-white">
              {adminEmail}
            </div>
            <div className="font-display text-[10px] uppercase tracking-[0.16em] text-[#ff9370]">
              Role: {adminRole}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs text-ink-secondary hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Site
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs text-red-300 hover:bg-red-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col overflow-x-hidden">
        <header className="flex items-center justify-between border-b border-white/10 bg-[#17091F]/80 px-6 py-4 lg:hidden">
          <JubilationWordmark compact />
          <Link href="/" className="text-xs font-medium text-brand-gold">
            Public Site
          </Link>
        </header>
        <div className="flex-1 p-5 sm:p-8 lg:p-10">{children}</div>
      </div>
    </div>
  );
}
