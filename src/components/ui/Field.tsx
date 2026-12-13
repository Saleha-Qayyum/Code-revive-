import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

interface FieldProps {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string | null;
  optional?: boolean;
  children: ReactNode;
  className?: string;
}

export function Field({ id, label, hint, error, optional, children, className }: FieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={id}
          className="text-[0.8125rem] font-medium tracking-wide text-foreground"
        >
          {label}
        </label>
        {optional && (
          <span className="text-[0.6875rem] tracking-wide text-muted-foreground uppercase">
            Optional
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p role="alert" className="text-[0.8125rem] text-danger">
          {error}
        </p>
      ) : (
        hint && <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

export const inputClass =
  "w-full rounded-lg border border-border bg-background/60 px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 " +
  "transition-[border-color,background-color,box-shadow] duration-150 ease-out " +
  "hover:border-border-strong focus:border-primary/60 focus:bg-background";
