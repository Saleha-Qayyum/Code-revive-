import { useState } from "react";
import type { FormEvent } from "react";
import {
  ArrowRight,
  Lightbulb,
  Radar,
  ScanSearch,
  ShieldCheck,
  Terminal,
  Wrench,
} from "lucide-react";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Callout } from "../components/ui/Callout";
import { Field, inputClass } from "../components/ui/Field";
import { Panel } from "../components/ui/Panel";
import { cn } from "../lib/utils";
import type { RecoverRequest } from "../lib/recoverClient";

interface DashboardProps {
  busy: boolean;
  onSubmit: (input: RecoverRequest) => void;
}

const NEXT_STEPS = [
  {
    icon: <ScanSearch className="size-4" />,
    title: "Check",
    body: "The repository is cloned in a fresh sandbox, then installed, built and tested — and you see the exact log.",
  },
  {
    icon: <Radar className="size-4" />,
    title: "Diagnose",
    body: "If the checks fail, CodeRevive reads the captured failure and works out the root cause.",
  },
  {
    icon: <Lightbulb className="size-4" />,
    title: "Learn",
    body: "You get a beginner-friendly explanation and what to learn, so the same class of problem doesn't bite twice.",
  },
  {
    icon: <Wrench className="size-4" />,
    title: "Verify",
    body: "Approve the proposed files and the checks run again, so you see before and after side by side.",
  },
];

/** Accepts any common GitHub form and returns exactly what the service expects. */
function toGithubUrl(value: string): string | null {
  const cleaned = value.trim().replace(/\.git$/i, "").replace(/\/+$/, "");
  const match = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+)$/i.exec(cleaned);
  if (!match) return null;
  return `https://github.com/${match[1]}/${match[2]}`;
}

export function DashboardScreen({ busy, onSubmit }: DashboardProps) {
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [showUrlError, setShowUrlError] = useState(false);

  const repoUrl = toGithubUrl(url);
  const canSubmit = Boolean(repoUrl) && !busy;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!repoUrl) {
      setShowUrlError(true);
      return;
    }
    onSubmit({ repoUrl, tutorial: description.trim(), tutorialDate: date });
  }

  return (
    <div className="space-y-6">
      <section className="atmosphere overflow-hidden rounded-2xl border border-border px-6 py-8 sm:px-8 sm:py-10">
        <Badge tone="primary" icon={<ShieldCheck className="size-3.5" />}>
          Evidence-first recovery
        </Badge>
        <h1 className="mt-4 max-w-3xl font-heading text-3xl leading-[1.1] font-semibold tracking-tight text-foreground sm:text-4xl">
          Revive the tutorial project that stopped running.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          CodeRevive runs a public repository for real in an isolated sandbox, reproduces how it
          breaks, explains the root cause in plain language, and proposes one minimal change — which
          you approve, then it re-runs to prove the fix.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Badge tone="muted" icon={<Terminal className="size-3.5" />}>
            Real sandbox execution
          </Badge>
          <Badge tone="muted" icon={<Radar className="size-3.5" />}>
            Evidence-backed diagnosis
          </Badge>
          <Badge tone="muted" icon={<Wrench className="size-3.5" />}>
            Human-approved fixes
          </Badge>
        </div>
      </section>

      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <Panel
            title="Start an analysis"
            subtitle="Point CodeRevive at a public Node/JavaScript repository."
            icon={<ScanSearch className="size-4" />}
          >
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <Field
                id="repo-url"
                label="Repository URL"
                error={
                  showUrlError && !repoUrl
                    ? "That doesn't look like a GitHub repository. Try https://github.com/owner/repo."
                    : null
                }
                hint="Public repositories only, with package.json in the root. The latest commit is pinned before anything runs."
              >
                <input
                  id="repo-url"
                  type="url"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="https://github.com/owner/repo"
                  value={url}
                  onChange={(event) => {
                    setUrl(event.target.value);
                    setShowUrlError(false);
                  }}
                  className={cn(inputClass, "font-mono text-[0.8125rem]")}
                />
              </Field>

              <Field
                id="tutorial"
                label="Tutorial description"
                hint="What the tutorial was meant to build, and anything that might explain the goal."
              >
                <textarea
                  id="tutorial"
                  rows={3}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="e.g. following a 2021 React course — the build fails as soon as I run it"
                  className={cn(inputClass, "resize-y leading-relaxed")}
                />
              </Field>

              <Field
                id="tutorial-date"
                label="Tutorial date"
                optional
                hint="When the tutorial assumed this would work (YYYY-MM-DD). It helps reproduce the correct toolchain era."
              >
                <input
                  id="tutorial-date"
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  className={cn(inputClass, "[color-scheme:dark]")}
                />
              </Field>

              <Button
                type="submit"
                size="lg"
                className="w-full sm:w-auto"
                iconRight={<ArrowRight className="size-4" />}
                disabled={!canSubmit}
                loading={busy}
              >
                {busy ? "Starting…" : "Revive this project"}
              </Button>
            </form>
          </Panel>
        </div>

        <div className="min-w-0 space-y-6">
          <Panel title="What happens next" icon={<Lightbulb className="size-4" />}>
            <ol className="space-y-4">
              {NEXT_STEPS.map((step) => (
                <li key={step.title} className="flex gap-3">
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-2 text-accent">
                    {step.icon}
                  </span>
                  <div>
                    <p className="text-[0.8125rem] font-semibold text-foreground">{step.title}</p>
                    <p className="mt-0.5 text-[0.75rem] leading-relaxed text-muted-foreground">
                      {step.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>

          <Callout tone="info" title="Give it a minute">
            Cloning, installing and building happen in a real sandbox, so each step can take one to
            two minutes. Keep this tab open — the log appears as soon as the run finishes.
          </Callout>
        </div>
      </div>
    </div>
  );
}
