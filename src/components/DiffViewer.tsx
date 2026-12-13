import { useMemo } from "react";
import { cn } from "../lib/utils";

type DiffLineType = "meta" | "hunk" | "add" | "del" | "ctx";

interface ParsedLine {
  type: DiffLineType;
  text: string;
}

function parseDiff(diff: string): ParsedLine[] {
  return diff
    .replace(/\n+$/, "")
    .split("\n")
    .map((raw) => {
      if (raw.startsWith("@@")) return { type: "hunk" as const, text: raw };
      if (raw.startsWith("---") || raw.startsWith("+++") || raw.startsWith("diff "))
        return { type: "meta" as const, text: raw };
      if (raw.startsWith("+")) return { type: "add" as const, text: raw };
      if (raw.startsWith("-")) return { type: "del" as const, text: raw };
      if (raw.startsWith("\\")) return { type: "meta" as const, text: raw };
      return { type: "ctx" as const, text: raw };
    });
}

const STYLES: Record<DiffLineType, string> = {
  meta: "text-muted-foreground/70",
  hunk: "text-muted-foreground bg-surface-2/60",
  add: "bg-success/15 text-success",
  del: "bg-danger/15 text-danger",
  ctx: "text-foreground/80",
};

export function DiffViewer({
  path,
  diff,
  className,
}: {
  path: string;
  diff: string;
  className?: string;
}) {
  const lines = useMemo(() => parseDiff(diff), [diff]);
  const added = lines.filter((l) => l.type === "add").length;
  const removed = lines.filter((l) => l.type === "del").length;

  return (
    <div className={cn("overflow-hidden rounded-lg border border-border", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-2/60 px-3.5 py-2">
        <span className="truncate font-mono text-[0.75rem] font-medium text-foreground">
          {path}
        </span>
        <span className="flex shrink-0 items-center gap-2 font-mono text-[0.6875rem]">
          <span className="text-success">+{added}</span>
          <span className="text-danger">−{removed}</span>
        </span>
      </div>
      <div className="scroll-thin max-h-[26rem] overflow-auto bg-background/80">
        <div className="py-1.5 font-mono text-[0.75rem] whitespace-pre">
          {lines.map((line, index) => (
            <div key={index} className={cn("px-3 py-[2px]", STYLES[line.type])}>
              {line.text.length ? line.text : " "}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
