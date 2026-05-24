import { cn } from "@/lib/cn";

export type StatProps = {
  value: string;
  label: string;
  className?: string;
};

export function Stat({ value, label, className }: StatProps) {
  return (
    <div className={cn("flex flex-col items-center text-center", className)}>
      <div className="display text-3xl md:text-4xl text-fg">{value}</div>
      <div className="mt-2 mono text-[10px] uppercase tracking-[0.22em] text-fg-dim">
        {label}
      </div>
    </div>
  );
}
