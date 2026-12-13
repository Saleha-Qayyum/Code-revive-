import clsx, { type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return "—";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(seconds < 10 ? 1 : 0)} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = Math.round(seconds % 60);
  return `${minutes}m ${rest}s`;
}

export function formatDate(iso: string, opts?: Intl.DateTimeFormatOptions): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...opts,
  });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function shortSha(sha: string): string {
  return sha.slice(0, 7);
}

export function splitLines(block: string): string[] {
  if (!block.trim()) return [];
  return block.replace(/\n+$/, "").split("\n");
}

/** Best-effort normaliser for a GitHub repository URL. */
export function normalizeRepoUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  const withoutGit = value.replace(/\.git$/i, "").replace(/\/+$/, "");
  try {
    const url = new URL(withoutGit.startsWith("http") ? withoutGit : `https://${withoutGit}`);
    if (!/(^|\.)github\.com$/i.test(url.hostname)) return null;
    const [owner, name] = url.pathname.replace(/^\//, "").split("/");
    if (!owner || !name) return null;
    return `https://github.com/${owner}/${name}`;
  } catch {
    return null;
  }
}

export function repoSlugFromUrl(url: string): string | null {
  const normalized = normalizeRepoUrl(url);
  if (!normalized) return null;
  const parts = normalized.replace("https://github.com/", "").split("/");
  return parts.slice(0, 2).join("/");
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function download(filename: string, contents: string, type = "text/plain"): void {
  const blob = new Blob([contents], { type });
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(href);
}
