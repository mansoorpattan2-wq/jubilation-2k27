import { cn } from "@/lib/utils/cn";

export function JubilationEmblem({
  className = "h-9 w-9",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <path
        d="M32 4L56 32L32 60L8 32L32 4Z"
        stroke="url(#jub-emblem-ring)"
        strokeWidth="2.2"
      />
      <ellipse
        cx="32"
        cy="32"
        rx="24"
        ry="10"
        transform="rotate(-32 32 32)"
        stroke="#FFC928"
        strokeOpacity="0.65"
        strokeWidth="1.25"
      />
      <ellipse
        cx="32"
        cy="32"
        rx="24"
        ry="10"
        transform="rotate(32 32 32)"
        stroke="#FF5B25"
        strokeOpacity="0.7"
        strokeWidth="1.25"
      />
      <path
        d="M32 15L45 32L32 49L19 32L32 15Z"
        fill="url(#jub-emblem-core)"
      />
      <path
        d="M32 15L38.5 32L32 49L25.5 32L32 15Z"
        fill="#FFFFFF"
        fillOpacity="0.16"
      />
      <circle cx="32" cy="32" r="3.4" fill="#FFFFFF" />
      <defs>
        <linearGradient
          id="jub-emblem-ring"
          x1="8"
          y1="4"
          x2="56"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFC928" />
          <stop offset="0.5" stopColor="#FF5B25" />
          <stop offset="1" stopColor="#85145F" />
        </linearGradient>
        <linearGradient
          id="jub-emblem-core"
          x1="19"
          y1="15"
          x2="45"
          y2="49"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFC928" />
          <stop offset="0.45" stopColor="#FF5B25" />
          <stop offset="1" stopColor="#85145F" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function JubilationWordmark({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <JubilationEmblem className={compact ? "h-8 w-8" : "h-9 w-9"} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-bold tracking-[0.14em] text-white sm:text-base">
          JUBILATION{" "}
          <span className="text-brand-gold">2K27</span>
        </span>
        {!compact && (
          <span className="mt-1 font-display text-[9px] font-medium uppercase tracking-[0.26em] text-ink-secondary">
            NEC &middot; National Fest
          </span>
        )}
      </span>
    </span>
  );
}
