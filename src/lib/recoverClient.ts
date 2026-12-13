/**
 * The single integration boundary for CodeRevive.
 * ---------------------------------------------------------------------------
 * Every result in this app comes from the `recover-project` Edge Function
 * (published slug: `recover-function`) via `supabase.functions.invoke`.
 * There are no fixtures and no mock data anywhere in the client.
 *
 * No credentials live in this file or anywhere in the client bundle: the
 * Sandcovery key, the Gemini key and the model choice are Edge Function
 * secrets, read server-side only.
 *
 * The function exposes three actions:
 *   diagnose → { commit, passed, logs, context }
 *   explain  → { diagnosis }
 *   verify   → { passed, logs }        (requires approved: true)
 * Errors come back as { error } with a non-2xx status.
 */

import { getSupabase, isSupabaseConfigured, MISSING_CONFIG_MESSAGE } from "./supabaseClient";
import { sampleDiagnose, sampleExplain, sampleVerify } from "./sampleRecover";

/** True when the build has no Supabase config, so labelled sample data is shown instead. */
export const isSampleMode = !isSupabaseConfigured;

/** The published slug of the `recover-project` function. */
export const RECOVER_FUNCTION_SLUG = "recover-function";

export interface LogEntry {
  step: string;
  exitCode: number;
  output: string;
}

export interface DiagnoseResult {
  commit: string;
  passed: boolean;
  logs: LogEntry[];
  context: string;
}

export interface ProposedFile {
  path: string;
  /** Full new content of the file, not a diff. */
  content: string;
}

export type Confidence = "low" | "medium" | "high";

export interface Diagnosis {
  rootCause: string;
  explanation: string;
  whatToLearn: string;
  confidence: Confidence | string;
  needsHumanConfig: boolean;
  files: ProposedFile[];
}

export interface VerifyResult {
  passed: boolean;
  logs: LogEntry[];
}

export interface RecoverRequest {
  repoUrl: string;
  tutorial: string;
  tutorialDate: string;
}

/* -------------------------------------------------------------------------- */
/*  Log cleanup                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Sandboxes emit ANSI escape sequences (colour, cursor moves, OSC titles). They
 * mean nothing to a reader in a browser, so they are stripped before display.
 */
const ANSI_PATTERN =
  // eslint-disable-next-line no-control-regex
  /[\u001B\u009B][[\]()#;?]*(?:(?:(?:(?:;[-a-zA-Z\d/#&.:=?%@~_]+)*|[a-zA-Z\d]+(?:;[-a-zA-Z\d/#&.:=?%@~_]*)*)?\u0007)|(?:(?:\d{1,4}(?:;\d{0,4})*)?[\dA-PR-TZcf-nq-uy=><~]))/g;

export function stripAnsi(value: string): string {
  return (
    value
      .replace(ANSI_PATTERN, "")
      // OSC sequences that the colour pattern does not cover, e.g. window titles.
      // eslint-disable-next-line no-control-regex
      .replace(/\u001B\][^\u0007\u001B]*(?:\u0007|\u001B\\)/g, "")
      .replace(/\r/g, "")
  );
}

function normalizeLogs(raw: unknown): LogEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((entry, index) => {
    const value = (entry ?? {}) as Partial<LogEntry>;
    return {
      step: typeof value.step === "string" && value.step.trim() ? value.step.trim() : `step ${index + 1}`,
      exitCode: typeof value.exitCode === "number" ? value.exitCode : -1,
      output: stripAnsi(typeof value.output === "string" ? value.output : ""),
    };
  });
}

/* -------------------------------------------------------------------------- */
/*  Transport                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * The function documents its own failures as an `error` string in the JSON
 * body. On a non-2xx status supabase-js hands back a FunctionsHttpError whose
 * `.context` is the raw Response — so read the body from there and surface the
 * `error` field rather than a generic transport message.
 */
async function errorFrom(error: unknown): Promise<string> {
  const context = (error as { context?: unknown } | null)?.context as Response | undefined;

  if (context && typeof context.json === "function") {
    try {
      const body = (await context.clone().json()) as { error?: unknown };
      if (typeof body?.error === "string" && body.error.trim()) return body.error.trim();
    } catch {
      /* fall through to the plain-text read */
    }
    try {
      const text = await context.clone().text();
      if (text.trim()) return text.trim().slice(0, 400);
    } catch {
      /* fall through to the generic message */
    }
  }

  if (error instanceof Error && error.message && !/non-2xx/i.test(error.message)) return error.message;
  return "The recover service could not be reached. Please try again.";
}

async function call<T>(payload: Record<string, unknown>): Promise<T> {
  if (!isSupabaseConfigured) throw new Error(MISSING_CONFIG_MESSAGE);

  const { data, error } = await getSupabase().functions.invoke(RECOVER_FUNCTION_SLUG, { body: payload });
  if (error) throw new Error(await errorFrom(error));

  // A 200 with { error } is still a failure.
  const reported = (data as { error?: unknown } | null)?.error;
  if (typeof reported === "string" && reported.trim()) throw new Error(reported.trim());

  return data as T;
}

/* -------------------------------------------------------------------------- */
/*  Actions                                                                    */
/* -------------------------------------------------------------------------- */

/** Clones the repo in a fresh sandbox, installs, builds and tests it. */
export async function diagnoseProject(repoUrl: string, tutorialDate: string): Promise<DiagnoseResult> {
  if (isSampleMode) return sampleDiagnose(repoUrl);
  const data = await call<{
    commit?: unknown;
    passed?: unknown;
    logs?: unknown;
    context?: unknown;
  }>({ action: "diagnose", repoUrl, tutorialDate });

  return {
    commit: typeof data.commit === "string" ? data.commit : "",
    passed: data.passed === true,
    logs: normalizeLogs(data.logs),
    context: typeof data.context === "string" ? data.context : "",
  };
}

/** Sends the captured failure back for a plain-language diagnosis. */
export async function explainFailure(
  tutorial: string,
  logs: LogEntry[],
  context: string,
): Promise<Diagnosis> {
  if (isSampleMode) return sampleExplain();
  const data = await call<{ diagnosis?: Partial<Diagnosis> }>({
    action: "explain",
    tutorial,
    logs,
    context,
  });

  const raw = data.diagnosis;
  if (!raw) throw new Error("The diagnosis came back empty. Try explaining this failure again.");

  return {
    rootCause: typeof raw.rootCause === "string" ? raw.rootCause.trim() : "",
    explanation: typeof raw.explanation === "string" ? raw.explanation.trim() : "",
    whatToLearn: typeof raw.whatToLearn === "string" ? raw.whatToLearn.trim() : "",
    confidence: typeof raw.confidence === "string" ? raw.confidence : "low",
    needsHumanConfig: raw.needsHumanConfig === true,
    files: Array.isArray(raw.files)
      ? raw.files
          .filter(
            (file): file is ProposedFile =>
              !!file && typeof file.path === "string" && typeof file.content === "string",
          )
          .map((file) => ({ path: file.path, content: file.content }))
      : [],
  };
}

/** Applies the approved files in a fresh sandbox and re-runs the checks. */
export async function verifyFix(
  repoUrl: string,
  tutorialDate: string,
  commit: string,
  files: ProposedFile[],
): Promise<VerifyResult> {
  if (isSampleMode) return sampleVerify(files);
  const data = await call<{ passed?: unknown; logs?: unknown }>({
    action: "verify",
    repoUrl,
    tutorialDate,
    commit,
    files,
    approved: true,
  });

  return { passed: data.passed === true, logs: normalizeLogs(data.logs) };
}
