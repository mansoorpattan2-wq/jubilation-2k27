import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-display text-sm font-semibold tracking-wide transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-orange text-white shadow-[0_10px_30px_-10px_rgba(255,91,37,0.65)] hover:bg-[#ff6d3d] hover:shadow-[0_14px_38px_-10px_rgba(255,91,37,0.8)]",
        gold:
          "bg-brand-gold text-[#17091F] shadow-[0_10px_30px_-10px_rgba(255,201,40,0.5)] hover:bg-[#ffd454]",
        secondary:
          "border border-white/20 bg-white/[0.04] text-white backdrop-blur-md hover:border-brand-gold/60 hover:bg-white/[0.09]",
        ghost: "text-ink-secondary hover:bg-white/[0.06] hover:text-white",
        destructive:
          "bg-red-600/90 text-white hover:bg-red-500",
      },
      size: {
        sm: "h-9 px-4 text-xs uppercase tracking-[0.12em]",
        md: "h-11 px-6 text-xs uppercase tracking-[0.14em]",
        lg: "h-13 px-8 py-3.5 text-sm uppercase tracking-[0.14em]",
        icon: "h-10 w-10 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
