import { ArrowLeft, CircleCheck, LoaderCircle, RefreshCw, ShieldCheck, Terminal } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Callout } from "../components/ui/Callout";
import { LogList } from "../components/LogList";
import { Panel } from "../components/ui/Panel";
import type { DiagnoseResult } from "../lib/recoverClient";

interface InvestigationScreenProps {
  repoUrl: string;
  state: "loading" | "done" | "error";
  result: DiagnoseResult | null;
  error: string | null;
  onRetry: () => void;
  onBack: () => void;
}

export function InvestigationScreen({
  repoUrl,
  state,
  result,
  error,
  onRetry,
  onBack,
}: InvestigationScreenProps) {
  return (
    <div className="space-y-6">
      <div className="min-w-0">
        <h1 className="font-heading text-xl font-semibold tracking-tight text-foreground">Checks</h1>
        <p className="mt-1 font-mono text-[0.8125rem] break-all text-muted-foreground">{repoUrl}</p>
      </div>

      {state === "loading" && (
        <Panel title="Running the checks" icon={<Terminal className="size-4" />}>
          <div className="flex items-start gap-3">
            <LoaderCircle className="mt-0.5 size-4 shrink-0 animate-spin text-accent" aria-hidden />
            <div className="min-w-0">
              <p className="text-[0.875rem] font-medium text-foreground">
                Cloning, installing, building and testing in a fresh sandbox…
              </p>
              <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">
                This usually takes one to two minutes, sometimes longer on a cold sandbox. Nothing is
                written to your repository.
              </p>
            </div>
          </div>
        </Panel>
      )}

      {state === "error" && (
        <div className="space-y-4">
          <Callout tone="danger" title="The checks couldn't run">
            {error}
          </Callout>
          <div className="flex flex-wrap gap-2.5">
            <Button onClick={onRetry} icon={<RefreshCw className="size-4" />}>
              Try again
            </Button>
            <Button variant="secondary" onClick={onBack} icon={<ArrowLeft className="size-4" />}>
              Back to the form
            </Button>
          </div>
        </div>
      )}

      {state === "done" && result && (
        <div className="space-y-6">
          {result.passed ? (
            <section className="atmosphere rounded-2xl border border-success/30 px-6 py-6">
              <div className="flex flex-wrap items-center gap-3">
                <CircleCheck className="size-6 shrink-0 text-success" aria-hidden />
                <div className="min-w-0">
                  <p className="font-heading text-lg font-semibold tracking-tight text-foreground">
                    Checks passed. This does not prove the app runs.
                  </p>
                  <p className="mt-0.5 max-w-2xl text-[0.8125rem] leading-relaxed text-muted-foreground">
                    Install, build and test all exited 0 on this commit, so there is no failure to
                    diagnose and CodeRevive has stopped here. A green build only means the code
                    compiled — it says nothing about whether the app behaves correctly in a browser.
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="secondary" onClick={onBack} icon={<ArrowLeft className="size-4" />}>
                  Analyse a different repository
                </Button>
              </div>
            </section>
          ) : (
            <Callout tone="warning" title="The checks failed">
              CodeRevive has the failure log and is working out the root cause. The raw output is
              kept below, and you can come back to it at any point.
            </Callout>
          )}

          <Panel
            title="Execution log"
            subtitle={`${result.logs.length} ${
              result.logs.length === 1 ? "step" : "steps"
            } captured · commit ${result.commit ? result.commit.slice(0, 10) : "unknown"}`}
            icon={<ShieldCheck className="size-4" />}
          >
            <LogList logs={result.logs} />
          </Panel>
        </div>
      )}
    </div>
  );
}
