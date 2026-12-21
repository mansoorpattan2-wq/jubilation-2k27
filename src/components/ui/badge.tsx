import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.16em]",
  {
    variants: {
      tone: {
        default: "border-white/15 bg-white/[0.05] text-ink-secondary",
        gold: "border-brand-gold/40 bg-brand-gold/10 text-brand-gold",
        orange: "border-brand-orange/40 bg-brand-orange/10 text-[#ff8b66]",
        purple: "border-brand-purple/60 bg-brand-purple/20 text-[#f3a6d6]",
        open: "border-emerald-400/35 bg-emerald-500/10 text-emerald-300",
        pending: "border-amber-400/35 bg-amber-500/10 text-amber-200",
        closed: "border-red-400/35 bg-red-500/10 text-red-300",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  }
);

export function Badge({
  className,
  tone,
  children,
}: {
  className?: string;
  children: React.ReactNode;
} & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ tone }), className)}>{children}</span>;
}
