import type { ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import { cn } from "../lib/utils";

export interface RailStep {
  id: string;
  label: string;
  icon?: ReactNode;
}

interface StageRailProps {
  steps: RailStep[];
  currentId: string;
  reachedIndex: number;
  onSelect: (id: string) => void;
}

export function StageRail({ steps, currentId, reachedIndex, onSelect }: StageRailProps) {
  const currentIndex = steps.findIndex((s) => s.id === currentId);

  return (
    <nav
      aria-label="Session steps"
      className="w-full min-w-0 max-w-full lg:sticky lg:top-6"
    >
      <ol className="scroll-thin flex w-full min-w-0 max-w-full gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0">
        {steps.map((step, index) => {
          const isCurrent = index === currentIndex;
          const isDone = index < currentIndex;
          const reachable = index <= reachedIndex;
          const clickable = reachable && !isCurrent;

          return (
            <li key={step.id} className="shrink-0 lg:shrink">
              <button
                type="button"
                aria-current={isCurrent ? "step" : undefined}
                disabled={!clickable}
                onClick={() => clickable && onSelect(step.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg border px-3 py-2.5 text-left whitespace-nowrap",
                  "transition-[background-color,border-color,color,opacity] duration-150 ease-out",
                  isCurrent
                    ? "border-primary/50 bg-primary/10"
                    : "border-border bg-surface/50",
                  clickable && "cursor-pointer hover:border-border-strong hover:bg-surface-2",
                  !reachable && "opacity-45",
                )}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-[0.6875rem]",
                    isDone
                      ? "border-success/40 bg-success/10 text-success"
                      : isCurrent
                        ? "border-primary/50 bg-primary/15 text-accent"
                        : "border-border bg-surface text-muted-foreground",
                  )}
                >
                  {isDone ? <CircleCheck className="size-3.5" /> : index + 1}
                </span>
                <span
                  className={cn(
                    "text-[0.8125rem] font-medium",
                    isCurrent ? "text-foreground" : "text-foreground/85",
                  )}
                >
                  {step.label}
                </span>
                {step.icon && (
                  <span className="ml-auto hidden text-muted-foreground lg:block">{step.icon}</span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
