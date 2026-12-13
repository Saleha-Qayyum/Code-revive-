import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

type StatTone = "default" | "success" | "danger" | "warning" | "primary";

const VALUE_TONES: Record<StatTone, string> = {
  default: "text-foreground",
  success: "text-success",
  danger: "text-danger",
  warning: "text-warning",
  primary: "text-accent",
};

interface StatProps {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  tone?: StatTone;
  className?: string;
}

export function Stat({ label, value, sub, icon, tone = "default", className }: StatProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface-2/50 px-4 py-3.5",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[0.6875rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
          {label}
        </span>
        {icon && <span className="text-muted-foreground">{icon}</span>}
      </div>
      <p
        className={cn(
          "mt-1.5 font-mono text-xl leading-none font-semibold tracking-tight",
          VALUE_TONES[tone],
        )}
      >
        {value}
      </p>
      {sub && <p className="mt-1.5 text-[0.75rem] text-muted-foreground">{sub}</p>}
    </div>
  );
}
