import { CircleCheck, ClipboardCheck, RefreshCw, TriangleAlert, Wrench } from "lucide-react";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { LogList } from "../components/LogList";
import { Panel } from "../components/ui/Panel";
import { Stat } from "../components/ui/Stat";
import { cn } from "../lib/utils";
import type { LogEntry, ProposedFile } from "../lib/recoverClient";

interface ResultScreenProps {
  repoUrl: string;
  commit: string;
  before: LogEntry[];
  after: LogEntry[];
  passed: boolean;
  files: ProposedFile[];
  onRestart: () => void;
}

/** Human-readable summary of a run's exit codes. */
function exitSummary(logs: LogEntry[]): string {
  if (logs.length === 0) return "no run";
  const failed = logs.find((log) => log.exitCode !== 0);
  return failed ? `exit ${failed.exitCode}` : "exit 0";
}

export function ResultScreen({
  repoUrl,
  commit,
  before,
  after,
  passed,
  files,
  onRestart,
}: ResultScreenProps) {
  const steps = after.length;

  return (
    <div className="space-y-6">
      <div className="min-w-0">
        <h1 className="font-heading text-xl font-semibold tracking-tight text-foreground">Result</h1>
        <p className="mt-1 font-mono text-[0.8125rem] break-all text-muted-foreground">
          {repoUrl} · {commit ? commit.slice(0, 10) : "unknown commit"}
        </p>
      </div>

      <section
        className={cn(
          "atmosphere rounded-2xl border px-6 py-6",
          passed ? "border-success/30" : "border-warning/30",
        )}
      >
        <div className="flex flex-wrap items-center gap-3">
          {passed ? (
            <CircleCheck className="size-6 shrink-0 text-success" aria-hidden />
          ) : (
            <TriangleAlert className="size-6 shrink-0 text-warning" aria-hidden />
          )}
          <div className="min-w-0">
            <p className="font-heading text-lg font-semibold tracking-tight text-foreground">
              {passed ? "The fix is verified." : "The checks still fail."}
            </p>
            <p className="mt-0.5 max-w-2xl text-[0.8125rem] leading-relaxed text-muted-foreground">
              {passed
                ? "The approved files were applied in a fresh sandbox and every step now exits 0. Compare the two runs below."
                : "The approved files were applied in a fresh sandbox, but a step still fails. The output on the right shows what remains."}
            </p>
          </div>
          <span className="ml-auto flex flex-wrap items-center gap-2">
            <Badge tone={passed ? "success" : "warning"}>{passed ? "Verified" : "Still failing"}</Badge>
          </span>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Before"
          value={exitSummary(before)}
          sub={`${before.length} ${before.length === 1 ? "step" : "steps"} · checks failed`}
          tone="danger"
          icon={<TriangleAlert className="size-4" />}
        />
        <Stat
          label="After"
          value={exitSummary(after)}
          sub={`${steps} ${steps === 1 ? "step" : "steps"} · with the approved files`}
          tone={passed ? "success" : "danger"}
          icon={<CircleCheck className="size-4" />}
        />
        <Stat
          label="Files applied"
          value={String(files.length)}
          sub={files.map((file) => file.path).join(", ") || "none"}
          tone="primary"
          icon={<Wrench className="size-4" />}
        />
      </div>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-2">
        <Panel
          title="Before — checks failed"
          subtitle="The original run, on the commit that was pinned."
          icon={<TriangleAlert className="size-4" />}
          className="border-danger/30"
        >
          <LogList logs={before} emptyMessage="No log was captured for the original run." />
        </Panel>

        <Panel
          title="After — with the fix applied"
          subtitle="The same steps re-run in a fresh sandbox with your approved files."
          icon={<ClipboardCheck className="size-4" />}
          className={passed ? "border-success/30" : "border-warning/30"}
        >
          <LogList logs={after} emptyMessage="No log was captured for the verified run." />
        </Panel>
      </div>

      <Panel title="Files applied" icon={<Wrench className="size-4" />}>
        <ul className="space-y-2">
          {files.map((file) => (
            <li key={file.path} className="flex items-center justify-between gap-3">
              <span className="truncate font-mono text-[0.8125rem] text-foreground">{file.path}</span>
              <Badge tone="success">replaced</Badge>
            </li>
          ))}
        </ul>
      </Panel>

      <div className="flex flex-wrap gap-2.5">
        <Button variant="ghost" onClick={onRestart} icon={<RefreshCw className="size-4" />}>
          Start another analysis
        </Button>
      </div>
    </div>
  );
}
