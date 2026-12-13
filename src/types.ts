/**
 * Core domain types for CodeRevive.
 *
 * `executionMode` is deliberately part of the data model, not the UI: it is the
 * single source of truth for whether a result came from a real sandbox run or a
 * prepared fixture. Nothing in the UI may present a fixture as a real run.
 */

export type ExecutionMode = "real" | "fixture";

export type SessionStatus =
  | "in_progress"
  | "awaiting_approval"
  | "verified"
  | "partial"
  | "failed"
  | "timed_out";

export type RunKind = "reproduce" | "verify";
export type RunStatus = "running" | "passed" | "failed" | "timeout";
export type StepStatus = "pending" | "running" | "passed" | "failed" | "skipped" | "timeout";

/** The four investigation stages shown to the user. */
export type StageId = "inspection" | "environment" | "execution" | "analysis";

export interface RunStep {
  id: string;
  label: string;
  command: string;
  status: StepStatus;
  exitCode: number | null;
  durationMs: number;
  stdout: string;
  stderr: string;
}

export interface Run {
  id: string;
  kind: RunKind;
  executionMode: ExecutionMode;
  /** e.g. "coderevive/demo-notely · recorded 2025-11-02" — never null in fixture mode. */
  fixtureSource: string | null;
  sandboxId: string | null;
  status: RunStatus;
  exitCode: number | null;
  durationMs: number;
  recordedAt: string;
  steps: RunStep[];
}

export interface RepoInfo {
  owner: string;
  name: string;
  url: string;
  branch: string;
  commitSha: string;
  commitDate: string;
  description: string;
  runtime: string;
  packageManager: string;
  hasLockfile: boolean;
  buildCommand: string;
  sourceFiles: number;
}

export interface Dependency {
  name: string;
  declared: string;
  resolved: string | null;
  role: "runtime" | "dev";
  suspected: boolean;
  note?: string;
}

export interface EvidenceLine {
  id: string;
  where: string;
  excerpt: string;
}

export interface Diagnosis {
  rootCause: string;
  /** 0..1 */
  confidence: number;
  suspected: {
    name: string;
    declared: string;
    resolved: string;
    issue: string;
  };
  evidence: EvidenceLine[];
  explanation: string[];
  lesson: {
    title: string;
    body: string[];
    checklist: string[];
  };
}

export interface PatchFile {
  path: string;
  /** Unified diff. */
  diff: string;
}

export interface Patch {
  id: string;
  summary: string;
  rationale: string;
  files: PatchFile[];
  status: "proposed" | "approved" | "rejected";
  approvedAt: string | null;
}

export interface Session {
  id: string;
  repoUrl: string;
  tutorialDate: string;
  description: string;
  repo: RepoInfo;
  status: SessionStatus;
  stage: StageId;
  executionMode: ExecutionMode;
  fixtureSource: string | null;
  dependencies: Dependency[];
  reproduceRun: Run | null;
  verifyRun: Run | null;
  diagnosis: Diagnosis | null;
  patch: Patch | null;
  createdAt: string;
}

export interface SessionInput {
  repoUrl: string;
  tutorialDate: string;
  description: string;
}

export interface InvestigationHandlers {
  onStage?: (stage: StageId, status: "running" | "done") => void;
}
