import { memo, useMemo, useState } from "react";
import { cn, splitLines } from "../lib/utils";
import { Tabs, type TabItem } from "./ui/Tabs";

const LogLine = memo(function LogLine({
  n,
  text,
  highlighted,
}: {
  n: number;
  text: string;
  highlighted: boolean;
}) {
  return (
    <div
      className={cn(
        "flex gap-3 px-3 py-[3px] leading-[1.7]",
        highlighted && "border-l-2 border-primary bg-primary/15",
      )}
    >
      <span className="w-7 shrink-0 text-right text-[0.6875rem] text-muted-foreground/50 select-none">
        {n}
      </span>
      <span className="min-w-0 flex-1 whitespace-pre-wrap break-all">{text.length ? text : " "}</span>
    </div>
  );
});

export interface LogViewerProps {
  stdout?: string;
  stderr?: string;
  /** Substrings to highlight as cited evidence (whole-line emphasis). */
  highlight?: string[];
  defaultTab?: "stdout" | "stderr";
  emptyMessage?: string;
  className?: string;
}

type Stream = "stdout" | "stderr";

export function LogViewer({
  stdout = "",
  stderr = "",
  highlight = [],
  defaultTab,
  emptyMessage = "No output was captured for this step.",
  className,
}: LogViewerProps) {
  const stdoutLines = useMemo(() => splitLines(stdout), [stdout]);
  const stderrLines = useMemo(() => splitLines(stderr), [stderr]);
  const hasOut = stdoutLines.length > 0;
  const hasErr = stderrLines.length > 0;

  const [tab, setTab] = useState<Stream>(defaultTab ?? (hasErr ? "stderr" : "stdout"));

  const tabs: TabItem[] = [];
  if (hasOut) tabs.push({ id: "stdout", label: "stdout", badge: String(stdoutLines.length) });
  if (hasErr) tabs.push({ id: "stderr", label: "stderr", badge: String(stderrLines.length) });

  const effective: Stream =
    tabs.length > 0 && !tabs.some((t) => t.id === tab) ? (tabs[0].id as Stream) : tab;
  const activeLines = effective === "stderr" ? stderrLines : stdoutLines;

  return (
    <div className={cn("space-y-2.5", className)}>
      {tabs.length > 1 ? (
        <Tabs
          tabs={tabs}
          value={effective}
          onChange={(id) => setTab(id as Stream)}
          label="Output streams"
        />
      ) : (
        <p className="font-mono text-[0.6875rem] tracking-wide text-muted-foreground uppercase">
          {hasErr ? "stderr" : hasOut ? "stdout" : "output"}
        </p>
      )}

      <div className="scroll-thin max-h-[24rem] overflow-auto rounded-lg border border-border bg-background/80">
        {activeLines.length === 0 ? (
          <p className="px-3 py-3 font-mono text-[0.75rem] text-muted-foreground">{emptyMessage}</p>
        ) : (
          <div className="py-1.5 font-mono text-[0.75rem] text-foreground/85">
            {activeLines.map((line, index) => (
              <LogLine
                key={`${effective}-${index}`}
                n={index + 1}
                text={line}
                highlighted={highlight.some((needle) => line.includes(needle))}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
