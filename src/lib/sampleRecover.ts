/**
 * SAMPLE DATA — used only while VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are
 * not set in this build. It lets the full Repository → Checks → Diagnosis →
 * Result flow be previewed. As soon as both variables are set, recoverClient
 * calls the real `recover-function` and nothing here is used.
 */
import type { DiagnoseResult, Diagnosis, LogEntry, ProposedFile, VerifyResult } from "./recoverClient";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const SAMPLE_NOTE = "[sample output — not a real sandbox run]\n";

export async function sampleDiagnose(repoUrl: string): Promise<DiagnoseResult> {
  await wait(1200);
  return {
    commit: "0000000000000000000000000000000000000000",
    passed: false,
    context: `Sample context for ${repoUrl}`,
    logs: [
      { step: "clone", exitCode: 0, output: `${SAMPLE_NOTE}Cloning ${repoUrl}...\ndone.` },
      {
        step: "install",
        exitCode: 0,
        output: `${SAMPLE_NOTE}npm warn deprecated node-sass@4.14.1\nadded 1342 packages in 41s`,
      },
      {
        step: "build",
        exitCode: 1,
        output:
          `${SAMPLE_NOTE}> react-scripts build\n\nError: error:0308010C:digital envelope routines::unsupported\n` +
          "    at new Hash (node:internal/crypto/hash:79:19)\n    at Object.createHash (node:crypto:139:10)\n" +
          "  opensslErrorStack: [ 'error:03000086:digital envelope routines::initialization error' ],\n  code: 'ERR_OSSL_EVP_UNSUPPORTED'",
      },
    ],
  };
}

export async function sampleExplain(): Promise<Diagnosis> {
  await wait(1200);
  return {
    rootCause:
      "Sample diagnosis: the project uses webpack 4 (via react-scripts 4), which relies on an MD4 hash that Node 17+ no longer allows by default.",
    explanation:
      "This is sample data shown because the recover service isn't connected yet. In a real run, this explains in plain language why the captured build failed.",
    whatToLearn:
      "Tutorial projects lock in the toolchain of their era. Pin the Node version the tutorial used, or upgrade the build tooling.",
    confidence: "medium",
    needsHumanConfig: false,
    files: [{ path: ".nvmrc", content: "16\n" }],
  };
}

export async function sampleVerify(_files: ProposedFile[]): Promise<VerifyResult> {
  await wait(1200);
  const logs: LogEntry[] = [
    { step: "install", exitCode: 0, output: `${SAMPLE_NOTE}Using Node 16 from .nvmrc\nadded 1342 packages in 39s` },
    { step: "build", exitCode: 0, output: `${SAMPLE_NOTE}> react-scripts build\nCompiled successfully.` },
  ];
  return { passed: true, logs };
}
