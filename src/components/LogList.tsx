import { memo, useMemo } from "react";
import { CircleCheck, TriangleAlert } from "lucide-react";
import { cn, splitLines } from "../lib/utils";
import type { LogEntry } from "../lib/recoverClient";

const LogLine = memo(function LogLine({ n, text }: { n: number; text: string }) {
  return (
    <div className="flex gap-3 px-3 py-[3px] leading-[1.7]">
      <span className="w-7 shrink-0 text-right text-[0.6875rem] text-muted-foreground/50 select-none">
        {n}
      </span>
      <span className="min-w-0 flex-1 whitespace-pre-wrap break-all">{text.length ? text : " "}</span>
    </div>
  );
});

export interface LogListProps {
  logs: LogEntry[];
  emptyMessage?: string;
  className?: string;
}

/** Renders each step of a sandbox run — its exit code and its full output. */
export function LogList({
  logs,
  emptyMessage = "No output was captured for this run.",
  className,
}: LogListProps) {
  const prepared = useMemo(
    () => logs.map((log) => ({ ...log, lines: splitLines(log.output) })),
    [logs],
  );

  if (prepared.length === 0) {
    return (
      <p className="rounded-lg border border-border bg-surface-2/40 px-3.5 py-3 text-[0.8125rem] text-muted-foreground">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      {prepared.map((log, index) => {
        const ok = log.exitCode === 0;
        return (
          <div key={`${log.step}-${index}`} className="overflow-hidden rounded-lg border border-border">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border bg-surface-2/50 px-4 py-2.5">
              <span
                className={cn(
                  "flex items-center gap-1.5 text-[0.8125rem] font-medium",
                  ok ? "text-success" : "text-danger",
                )}
              >
                {ok ? (
                  <CircleCheck className="size-3.5" aria-hidden />
                ) : (
                  <TriangleAlert className="size-3.5" aria-hidden />
                )}
                {log.step}
              </span>
              <span
                className={cn(
                  "ml-auto font-mono text-[0.6875rem]",
                  ok ? "text-success" : "text-danger",
                )}
              >
                exit {log.exitCode}
              </span>
            </div>
            <div className="scroll-thin max-h-72 overflow-auto bg-background/80">
              {log.lines.length === 0 ? (
                <p className="px-3 py-2 font-mono text-[0.75rem] text-muted-foreground">
                  This step produced no output.
                </p>
              ) : (
                <div className="py-1.5 font-mono text-[0.75rem] text-foreground/85">
                  {log.lines.map((line, i) => (
                    <LogLine key={i} n={i + 1} text={line} />
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
