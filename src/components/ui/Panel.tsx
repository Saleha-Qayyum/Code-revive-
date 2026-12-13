import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

interface PanelProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function Panel({
  title,
  subtitle,
  icon,
  action,
  children,
  className,
  bodyClassName,
}: PanelProps) {
  const hasHeader = Boolean(title || action);
  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-surface/70 shadow-[0_1px_0_rgba(255,255,255,0.03)_inset]",
        className,
      )}
    >
      {hasHeader && (
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-border px-5 py-4">
          <div className="flex min-w-0 items-start gap-3">
            {icon && <span className="mt-[3px] shrink-0 text-primary">{icon}</span>}
            <div className="min-w-0">
              {title && (
                <h2 className="font-heading text-[0.9375rem] font-semibold tracking-tight text-foreground">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">{subtitle}</p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      <div className={cn("px-5 py-5", bodyClassName)}>{children}</div>
    </section>
  );
}
