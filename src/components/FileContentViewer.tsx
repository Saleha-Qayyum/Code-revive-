import { useMemo } from "react";
import { cn, splitLines } from "../lib/utils";

export interface FileContentViewerProps {
  path: string;
  /** The file's full proposed content. */
  content: string;
  className?: string;
}

/** Shows the complete new content of a proposed file, with line numbers. */
export function FileContentViewer({ path, content, className }: FileContentViewerProps) {
  const lines = useMemo(() => splitLines(content), [content]);

  return (
    <div className={cn("overflow-hidden rounded-lg border border-border", className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border bg-surface-2/60 px-3.5 py-2">
        <span className="truncate font-mono text-[0.75rem] font-medium text-foreground">{path}</span>
        <span className="shrink-0 font-mono text-[0.6875rem] text-muted-foreground">
          {lines.length} {lines.length === 1 ? "line" : "lines"} · full new content
        </span>
      </div>
      <div className="scroll-thin max-h-[26rem] overflow-auto bg-background/80">
        <div className="py-1.5 font-mono text-[0.75rem] leading-[1.7] text-foreground/85">
          {lines.map((line, index) => (
            <div key={index} className="flex gap-3 px-3 py-[2px]">
              <span className="w-8 shrink-0 text-right text-muted-foreground/50 select-none">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 whitespace-pre-wrap break-all">
                {line.length ? line : " "}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
