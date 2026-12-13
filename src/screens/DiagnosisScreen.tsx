import { useMemo, useState } from "react";
import {
  ArrowLeft,
  CircleCheck,
  GraduationCap,
  LoaderCircle,
  RefreshCw,
  TriangleAlert,
  X,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Callout } from "../components/ui/Callout";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { FileContentViewer } from "../components/FileContentViewer";
import { LogList } from "../components/LogList";
import { Panel } from "../components/ui/Panel";
import { cn } from "../lib/utils";
import type { Diagnosis, LogEntry } from "../lib/recoverClient";

interface DiagnosisScreenProps {
  repoUrl: string;
  state: "loading" | "done" | "error";
  diagnosis: Diagnosis | null;
  error: string | null;
  logs: LogEntry[];
  decision: "pending" | "rejected";
  verifyState: "idle" | "loading" | "done" | "error";
  verifyError: string | null;
  onRetryExplain: () => void;
  onApprove: () => void;
  onReject: () => void;
  onReconsider: () => void;
  onRestart: () => void;
}

const CONFIDENCE: Record<string, { pct: number; bar: string; label: string }> = {
  high: { pct: 90, bar: "bg-success", label: "High" },
  medium: { pct: 65, bar: "bg-warning", label: "Medium" },
  low: { pct: 30, bar: "bg-danger", label: "Low" },
};

/** Splits a plain-text field into readable paragraphs. */
function paragraphs(value: string): string[] {
  return value.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
}

export function DiagnosisScreen({
  repoUrl,
  state,
  diagnosis,
  error,
  logs,
  decision,
  verifyState,
  verifyError,
  onRetryExplain,
  onApprove,
  onReject,
  onReconsider,
  onRestart,
}: DiagnosisScreenProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const confidence = useMemo(() => {
    const key = (diagnosis?.confidence ?? "low").toLowerCase();
    return CONFIDENCE[key] ?? CONFIDENCE.low;
  }, [diagnosis]);

  const files = diagnosis?.files ?? [];
  const needsHuman = Boolean(diagnosis && (diagnosis.needsHumanConfig || files.length === 0));

  return (
    <div className="space-y-6">
      <div className="min-w-0">
        <h1 className="font-heading text-xl font-semibold tracking-tight text-foreground">
          Diagnosis
        </h1>
        <p className="mt-1 font-mono text-[0.8125rem] break-all text-muted-foreground">{repoUrl}</p>
      </div>

      {state === "loading" && (
        <Panel title="Working out the root cause" icon={<LoaderCircle className="size-4" />}>
          <div className="flex items-start gap-3">
            <LoaderCircle className="mt-0.5 size-4 shrink-0 animate-spin text-accent" aria-hidden />
            <div className="min-w-0">
              <p className="text-[0.875rem] font-medium text-foreground">
                Reading the captured failure and the repository files…
              </p>
              <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">
                This usually takes one to two minutes. The log from the failed run is already saved —
                you can read it under Checks while you wait.
              </p>
            </div>
          </div>
        </Panel>
      )}

      {state === "error" && (
        <div className="space-y-4">
          <Callout tone="danger" title="The diagnosis failed">
            {error}
          </Callout>
          <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">
            Retrying only repeats this step — the check results above are unchanged, so nothing has to
            be re-run in the sandbox.
          </p>
          <Button onClick={onRetryExplain} icon={<RefreshCw className="size-4" />}>
            Retry
          </Button>
        </div>
      )}

      {state === "done" && diagnosis && (
        <>
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <div className="min-w-0 space-y-6">
              <Panel title="Explanation" icon={<TriangleAlert className="size-4" />}>
                <div className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3.5">
                  <p className="text-[0.6875rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    Root cause
                  </p>
                  <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-foreground">
                    {diagnosis.rootCause || "The failure couldn't be summarised in one line."}
                  </p>
                </div>

                {diagnosis.explanation && (
                  <div className="mt-4 space-y-3">
                    {paragraphs(diagnosis.explanation).map((paragraph, index) => (
                      <p key={index} className="text-[0.8125rem] leading-relaxed text-muted-foreground">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                )}

                <div className="mt-5">
                  <div className="flex items-center justify-between text-[0.6875rem] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                    <span>Confidence</span>
                    <span className="font-mono">
                      {confidence.label}
                      {typeof diagnosis.confidence === "string" ? "" : ""}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
                    <div
                      className={cn("h-full rounded-full", confidence.bar)}
                      style={{ width: `${confidence.pct}%` }}
                    />
                  </div>
                </div>
              </Panel>

              <Panel
                title="What you should learn"
                subtitle="The point isn't this one fix — it's recognising this class of problem next time."
                icon={<GraduationCap className="size-4" />}
                className="border-primary/30"
              >
                {diagnosis.whatToLearn ? (
                  <div className="space-y-3">
                    {paragraphs(diagnosis.whatToLearn).map((paragraph, index) => (
                      <p key={index} className="text-[0.875rem] leading-relaxed text-foreground/90">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="text-[0.8125rem] text-muted-foreground">
                    No learning note came back with this diagnosis.
                  </p>
                )}
              </Panel>

              <Panel title="Failing log" subtitle="The captured output this diagnosis is based on.">
                <LogList logs={logs} emptyMessage="No log was captured for this run." />
              </Panel>
            </div>

            <div className="min-w-0 space-y-6">
              <Panel
                title="Suggested change"
                subtitle={
                  files.length
                    ? `${files.length} ${files.length === 1 ? "file" : "files"} replaced in full`
                    : "No files were proposed"
                }
                icon={<CircleCheck className="size-4" />}
                className={cn(decision === "rejected" && "opacity-70")}
              >
                {files.length > 0 ? (
                  <>
                    <p className="mb-4 text-[0.8125rem] leading-relaxed text-muted-foreground">
                      Each file below is replaced with the complete content shown. Nothing is written
                      to your repository until you approve it.
                    </p>
                    <div className="space-y-4">
                      {files.map((file) => (
                        <FileContentViewer key={file.path} path={file.path} content={file.content} />
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">
                    CodeRevive didn't propose any file changes for this failure.
                  </p>
                )}
              </Panel>

              <Panel title="Your decision">
                {verifyState === "loading" ? (
                  <div className="flex items-start gap-3">
                    <LoaderCircle
                      className="mt-0.5 size-4 shrink-0 animate-spin text-accent"
                      aria-hidden
                    />
                    <div className="min-w-0">
                      <p className="text-[0.8125rem] font-medium text-foreground">
                        Applying the approved files and re-running the checks…
                      </p>
                      <p className="mt-1 text-[0.75rem] leading-relaxed text-muted-foreground">
                        A fresh sandbox is being built. This can take one to two minutes.
                      </p>
                    </div>
                  </div>
                ) : decision === "rejected" ? (
                  <div className="space-y-4">
                    <Callout tone="warning" title="Change rejected">
                      Nothing was applied and your repository is untouched. The diagnosis is still
                      here if you'd like to reconsider it.
                    </Callout>
                    <div className="flex flex-wrap gap-2.5">
                      <Button
                        variant="secondary"
                        onClick={onReconsider}
                        icon={<ArrowLeft className="size-4" />}
                      >
                        Reconsider the change
                      </Button>
                      <Button variant="ghost" onClick={onRestart} icon={<RefreshCw className="size-4" />}>
                        Start another analysis
                      </Button>
                    </div>
                  </div>
                ) : needsHuman ? (
                  <div className="space-y-4">
                    <Callout tone="warning" title="A person has to configure this one">
                      {diagnosis.needsHumanConfig
                        ? "This failure depends on a secret or environment variable that CodeRevive can't and shouldn't supply — such as an API key or database URL. Only you can set it, so there's nothing safe to apply automatically."
                        : "No file changes were proposed, so there's nothing CodeRevive can apply for you."}
                    </Callout>
                    <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">
                      Set the configuration yourself using the explanation above, then run the checks
                      again to see whether the failure clears.
                    </p>
                    <Button variant="secondary" onClick={onRestart} icon={<RefreshCw className="size-4" />}>
                      Start another analysis
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-[0.8125rem] leading-relaxed text-muted-foreground">
                      Approving writes the files listed on the left into a fresh sandbox and runs the
                      checks again, so the result is proven rather than assumed. Rejecting changes
                      nothing at all.
                    </p>
                    {verifyState === "error" && (
                      <Callout tone="danger" title="The fix couldn't be verified">
                        {verifyError}
                      </Callout>
                    )}
                    <div className="flex flex-wrap gap-2.5">
                      <Button onClick={() => setConfirmOpen(true)} icon={<CircleCheck className="size-4" />}>
                        Approve &amp; verify
                      </Button>
                      <Button variant="secondary" onClick={onReject} icon={<X className="size-4" />}>
                        Reject
                      </Button>
                    </div>
                  </div>
                )}
              </Panel>
            </div>
          </div>

          <ConfirmDialog
            open={confirmOpen}
            title="Apply these files and verify the fix?"
            description={
              <>
                <p>
                  {files.length} {files.length === 1 ? "file" : "files"} will be replaced with the
                  proposed content in a fresh sandbox, then the checks run again.
                </p>
                <p className="mt-2">Nothing is pushed to GitHub.</p>
              </>
            }
            confirmLabel="Approve & verify"
            onConfirm={() => {
              setConfirmOpen(false);
              onApprove();
            }}
            onClose={() => setConfirmOpen(false)}
          />
        </>
      )}
    </div>
  );
}
