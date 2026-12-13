import { useMemo, useState } from "react";
import { Boxes, ClipboardCheck, Plus, Radar, Terminal } from "lucide-react";
import { Button } from "./components/ui/Button";
import { StageRail, type RailStep } from "./components/StageRail";
import {
  diagnoseProject,
  explainFailure,
  verifyFix,
  type DiagnoseResult,
  type Diagnosis,
  type RecoverRequest,
  type VerifyResult,
  isSampleMode,
} from "./lib/recoverClient";
import { Callout } from "./components/ui/Callout";
import { DashboardScreen } from "./screens/DashboardScreen";
import { DiagnosisScreen } from "./screens/DiagnosisScreen";
import { InvestigationScreen } from "./screens/InvestigationScreen";
import { ResultScreen } from "./screens/ResultScreen";

type StepId = "form" | "checks" | "diagnosis" | "result";
type Load = "idle" | "loading" | "done" | "error";

const ORDER: StepId[] = ["form", "checks", "diagnosis", "result"];

const STEPS: RailStep[] = [
  { id: "form", label: "Repository", icon: <Boxes className="size-3.5" /> },
  { id: "checks", label: "Checks", icon: <Terminal className="size-3.5" /> },
  { id: "diagnosis", label: "Diagnosis", icon: <Radar className="size-3.5" /> },
  { id: "result", label: "Result", icon: <ClipboardCheck className="size-3.5" /> },
];

function messageFrom(cause: unknown): string {
  if (cause instanceof Error && cause.message) return cause.message;
  return "Something went wrong. Please try again.";
}

export default function App() {
  const [phase, setPhase] = useState<StepId>("form");
  const [request, setRequest] = useState<RecoverRequest | null>(null);

  const [diagnoseState, setDiagnoseState] = useState<Load>("idle");
  const [diagnoseResult, setDiagnoseResult] = useState<DiagnoseResult | null>(null);
  const [diagnoseError, setDiagnoseError] = useState<string | null>(null);

  const [explainState, setExplainState] = useState<Load>("idle");
  const [diagnosis, setDiagnosis] = useState<Diagnosis | null>(null);
  const [explainError, setExplainError] = useState<string | null>(null);

  const [verifyState, setVerifyState] = useState<Load>("idle");
  const [verifyResult, setVerifyResult] = useState<VerifyResult | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [decision, setDecision] = useState<"pending" | "rejected">("pending");

  function clearRun() {
    setDiagnoseState("idle");
    setDiagnoseResult(null);
    setDiagnoseError(null);
    setExplainState("idle");
    setDiagnosis(null);
    setExplainError(null);
    setVerifyState("idle");
    setVerifyResult(null);
    setVerifyError(null);
    setDecision("pending");
  }

  /** Step 4 — explain the captured failure. Retrying repeats only this step. */
  async function runExplain(input: RecoverRequest, run: DiagnoseResult) {
    setPhase("diagnosis");
    setExplainState("loading");
    setExplainError(null);
    setDiagnosis(null);
    try {
      const next = await explainFailure(input.tutorial, run.logs, run.context);
      setDiagnosis(next);
      setExplainState("done");
    } catch (cause) {
      setExplainState("error");
      setExplainError(messageFrom(cause));
    }
  }

  /** Step 2 — run the checks. A pass stops here; a failure goes on to explain. */
  async function runDiagnose(input: RecoverRequest) {
    setRequest(input);
    setPhase("checks");
    clearRun();
    setDiagnoseState("loading");
    try {
      const run = await diagnoseProject(input.repoUrl, input.tutorialDate);
      setDiagnoseResult(run);
      setDiagnoseState("done");
      if (!run.passed) await runExplain(input, run);
    } catch (cause) {
      setDiagnoseState("error");
      setDiagnoseError(messageFrom(cause));
    }
  }

  /** Step 6 — only ever called from an explicit Approve. */
  async function handleApprove() {
    if (!request || !diagnoseResult || !diagnosis) return;
    setVerifyState("loading");
    setVerifyError(null);
    try {
      const result = await verifyFix(
        request.repoUrl,
        request.tutorialDate,
        diagnoseResult.commit,
        diagnosis.files,
      );
      setVerifyResult(result);
      setVerifyState("done");
      setPhase("result");
    } catch (cause) {
      setVerifyState("error");
      setVerifyError(messageFrom(cause));
    }
  }

  function reset() {
    clearRun();
    setRequest(null);
    setPhase("form");
  }

  const reachedIndex = useMemo(() => {
    if (verifyResult) return 3;
    if (phase === "diagnosis") return 2;
    if (request) return 1;
    return 0;
  }, [phase, request, verifyResult]);

  function goTo(id: StepId) {
    if (id !== "form" && ORDER.indexOf(id) <= reachedIndex) setPhase(id);
  }

  const showRail = Boolean(request) && phase !== "form";

  return (
    <div className="atmosphere flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-primary/15 font-mono text-[0.8125rem] font-bold text-accent">
              CR
            </span>
            <div className="min-w-0">
              <p className="font-heading text-[0.9375rem] leading-none font-semibold tracking-tight text-foreground">
                CodeRevive
              </p>
              {request && (
                <p className="mt-1 truncate text-[0.6875rem] text-muted-foreground">
                  {request.repoUrl.replace(/^https:\/\/github\.com\//, "")}
                </p>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            {request && (
              <Button variant="secondary" size="sm" icon={<Plus className="size-3.5" />} onClick={reset}>
                New
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {isSampleMode && (
          <Callout tone="warning" title="Sample mode" className="mb-6">
            The recover service isn't connected in this build, so every result shown is sample data,
            not a real sandbox run. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to run real analyses.
          </Callout>
        )}
        {showRail && request ? (
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
            <StageRail
              steps={STEPS}
              currentId={phase}
              reachedIndex={reachedIndex}
              onSelect={(id) => goTo(id as StepId)}
            />
            <div className="min-w-0">
              {phase === "checks" && (
                <InvestigationScreen
                  repoUrl={request.repoUrl}
                  state={diagnoseState === "idle" ? "loading" : diagnoseState}
                  result={diagnoseResult}
                  error={diagnoseError}
                  onRetry={() => runDiagnose(request)}
                  onBack={reset}
                />
              )}

              {phase === "diagnosis" && (
                <DiagnosisScreen
                  repoUrl={request.repoUrl}
                  state={explainState === "idle" ? "loading" : explainState}
                  diagnosis={diagnosis}
                  error={explainError}
                  logs={diagnoseResult?.logs ?? []}
                  decision={decision}
                  verifyState={verifyState}
                  verifyError={verifyError}
                  onRetryExplain={() => diagnoseResult && runExplain(request, diagnoseResult)}
                  onApprove={handleApprove}
                  onReject={() => setDecision("rejected")}
                  onReconsider={() => setDecision("pending")}
                  onRestart={reset}
                />
              )}

              {phase === "result" && diagnoseResult && verifyResult && (
                <ResultScreen
                  repoUrl={request.repoUrl}
                  commit={diagnoseResult.commit}
                  before={diagnoseResult.logs}
                  after={verifyResult.logs}
                  passed={verifyResult.passed}
                  files={diagnosis?.files ?? []}
                  onRestart={reset}
                />
              )}
            </div>
          </div>
        ) : (
          <DashboardScreen busy={diagnoseState === "loading"} onSubmit={runDiagnose} />
        )}
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <p className="max-w-3xl text-[0.75rem] leading-relaxed text-muted-foreground">
            {isSampleMode
              ? "Sample mode: results on this page are illustrative sample data until the recover service is connected."
              : "Every result on this page comes from a real sandbox run — nothing is prepared or replayed."}
            The credentials that make it work (Sandcovery, Gemini, GitHub) live only as server-side
            secrets and are never sent to this app.
          </p>
        </div>
      </footer>
    </div>
  );
}
