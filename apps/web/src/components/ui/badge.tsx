import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", {
  variants: {
    tone: {
      neutral: "border-white/15 bg-white/5 text-white/70",
      cyan: "border-cyan/30 bg-cyan/10 text-cyan-300",
      blue: "border-azure/40 bg-azure/15 text-azure-400",
      green: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
      amber: "border-amber-400/30 bg-amber-400/10 text-amber-300",
      red: "border-red-400/30 bg-red-400/10 text-red-300",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

const STATUS_TONE: Record<string, BadgeProps["tone"]> = {
  new: "cyan", contacted: "blue", qualified: "amber", proposal: "blue", won: "green", lost: "red",
  planning: "neutral", in_progress: "blue", review: "amber", done: "green", on_hold: "red",
  todo: "neutral", doing: "blue",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return <Badge tone={STATUS_TONE[status] ?? "neutral"}>{label ?? status}</Badge>;
}
