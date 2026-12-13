import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, OctagonAlert } from "lucide-react";
import { cn } from "../../lib/utils";

export type CalloutTone = "info" | "warning" | "danger" | "success";

const TONES: Record<CalloutTone, { wrap: string; icon: ReactNode }> = {
  info: {
    wrap: "border-info/35 bg-info/8",
    icon: <Info className="size-4 text-info" />,
  },
  warning: {
    wrap: "border-warning/35 bg-warning/8",
    icon: <AlertTriangle className="size-4 text-warning" />,
  },
  danger: {
    wrap: "border-danger/40 bg-danger/10",
    icon: <OctagonAlert className="size-4 text-danger" />,
  },
  success: {
    wrap: "border-success/35 bg-success/8",
    icon: <CheckCircle2 className="size-4 text-success" />,
  },
};

interface CalloutProps {
  tone?: CalloutTone;
  title?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Callout({ tone = "info", title, children, className }: CalloutProps) {
  const { wrap, icon } = TONES[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : undefined}
      className={cn("flex gap-3 rounded-lg border px-4 py-3", wrap, className)}
    >
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0 text-[0.8125rem] leading-relaxed text-foreground/90">
        {title && <p className="mb-0.5 font-semibold text-foreground">{title}</p>}
        {children}
      </div>
    </div>
  );
}
