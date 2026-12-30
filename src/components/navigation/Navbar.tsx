"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { JubilationWordmark } from "@/components/brand/JubilationLogo";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";
import { cn } from "@/lib/utils/cn";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // Hide public navbar on admin workspace
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled ? "py-3" : "py-5"
        )}
      >
        <div className="container-festival">
          <nav
            aria-label="Primary navigation"
            className={cn(
              "flex items-center justify-between rounded-full border px-4 py-2.5 transition-all duration-500 sm:px-6",
              scrolled
                ? "border-white/15 bg-[#17091F]/88 shadow-[0_18px_50px_-18px_rgba(0,0,0,0.85)] backdrop-blur-xl"
                : "border-white/10 bg-[#17091F]/40 backdrop-blur-md"
            )}
          >
            <Link
              href="/"
              className="rounded-full focus-visible:outline-offset-4"
              aria-label="JUBILATION 2K27 Home"
            >
              <JubilationWordmark />
            </Link>

            <ul className="hidden items-center gap-1 lg:flex">
              {SITE_CONFIG.navItems.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname?.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "relative rounded-full px-3 py-2 font-display text-xs font-medium uppercase tracking-[0.14em] transition-colors xl:px-4",
                        isActive
                          ? "text-white"
                          : "text-ink-secondary hover:text-white"
                      )}
                    >
                      {item.label}
                      {isActive && (
                        <motion.span
                          layoutId="nav-active-pill"
                          className="absolute inset-0 -z-10 rounded-full border border-brand-gold/30 bg-white/[0.08]"
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2.5">
              <Button
                asChild
                size="sm"
                variant="primary"
                className="hidden sm:inline-flex"
              >
                <Link href="/register">
                  Register Now
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white transition hover:border-brand-gold/60 lg:hidden"
                aria-label="Open menu"
                aria-expanded={menuOpen}
              >
                <Menu className="h-5 w-5" />
              </button>
            </div>
          </nav>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            className="fixed inset-0 z-[70] flex flex-col bg-[#17091F]/98 backdrop-blur-2xl lg:hidden"
          >
            <div className="container-festival flex items-center justify-between py-6">
              <JubilationWordmark compact />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="container-festival flex flex-1 flex-col justify-center gap-2 pb-12">
              {SITE_CONFIG.navItems.map((item, idx) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * idx, duration: 0.35 }}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between border-b border-white/10 py-5 font-heading text-3xl font-bold tracking-tight transition-colors sm:text-4xl",
                      pathname === item.href
                        ? "text-brand-gold"
                        : "text-white hover:text-brand-orange"
                    )}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-6 w-6 opacity-60" />
                  </Link>
                </motion.div>
              ))}

              <div className="mt-8 flex flex-col gap-3">
                <Button asChild size="lg" variant="primary" className="w-full">
                  <Link href="/register">Register Now</Link>
                </Button>
                <Button asChild size="lg" variant="secondary" className="w-full">
                  <Link href="/admin">Organizer Dashboard</Link>
                </Button>
              </div>

              <div className="mt-8 text-xs text-ink-secondary">
                <p className="font-display uppercase tracking-[0.18em] text-brand-gold">
                  {SITE_CONFIG.dates.mainVerbose}
                </p>
                <p className="mt-1">{SITE_CONFIG.institution.name} ({SITE_CONFIG.institution.status})</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
