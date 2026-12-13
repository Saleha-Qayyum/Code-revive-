import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export type BadgeTone =
  | "neutral"
  | "muted"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info";

const TONES: Record<BadgeTone, string> = {
  neutral: "border-border bg-surface-2 text-foreground",
  muted: "border-border bg-transparent text-muted-foreground",
  primary: "border-primary/40 bg-primary/15 text-accent",
  success: "border-success/40 bg-success/15 text-success",
  warning: "border-warning/40 bg-warning/15 text-warning",
  danger: "border-danger/40 bg-danger/15 text-danger",
  info: "border-info/40 bg-info/15 text-info",
};

interface BadgeProps {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  title?: string;
}

export function Badge({ tone = "neutral", icon, children, className, title }: BadgeProps) {
  return (
    <span
      title={title}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-[3px] text-[0.6875rem] font-semibold tracking-[0.04em] uppercase",
        TONES[tone],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
