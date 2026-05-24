import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

type ChipTone = "neutral" | "gold" | "signal";

type ChipProps = {
  tone?: ChipTone;
  children: ReactNode;
  className?: string;
  dot?: boolean;
};

const toneClasses: Record<ChipTone, string> = {
  neutral: "text-fg-muted border-border",
  gold: "text-accent border-accent/30",
  signal: "text-signal border-signal/30",
};

export function Chip({ tone = "neutral", children, className, dot = false }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border bg-bg-elev/50",
        "px-3 py-1 mono text-[10.5px] uppercase tracking-[0.18em]",
        toneClasses[tone],
        className,
      )}
    >
      {dot ? <span className={cn("dot")} style={{ color: "currentColor" }} /> : null}
      {children}
    </span>
  );
}
