import type { ReactNode } from "react";
import { Circle, CircleCheck, CircleX, Clock, LoaderCircle } from "lucide-react";
import { Badge, type BadgeTone } from "./ui/Badge";
import type { RunStatus, SessionStatus, StepStatus } from "../types";

type AnyStatus = RunStatus | SessionStatus | StepStatus;
type IconKind = "ok" | "fail" | "wait" | "busy" | "idle";

const ICONS: Record<IconKind, ReactNode> = {
  ok: <CircleCheck className="size-3.5" />,
  fail: <CircleX className="size-3.5" />,
  wait: <Clock className="size-3.5" />,
  busy: <LoaderCircle className="size-3.5 animate-spin" />,
  idle: <Circle className="size-3" />,
};

const MAP: Record<AnyStatus, { label: string; tone: BadgeTone; icon: IconKind }> = {
  pending: { label: "Pending", tone: "muted", icon: "idle" },
  skipped: { label: "Skipped", tone: "muted", icon: "idle" },
  running: { label: "Running", tone: "primary", icon: "busy" },
  in_progress: { label: "In progress", tone: "primary", icon: "busy" },
  passed: { label: "Passed", tone: "success", icon: "ok" },
  verified: { label: "Verified", tone: "success", icon: "ok" },
  failed: { label: "Failed", tone: "danger", icon: "fail" },
  partial: { label: "Partial fix", tone: "warning", icon: "wait" },
  timeout: { label: "Timed out", tone: "warning", icon: "wait" },
  timed_out: { label: "Timed out", tone: "warning", icon: "wait" },
  awaiting_approval: { label: "Awaiting approval", tone: "warning", icon: "wait" },
};

export function StatusBadge({ status, className }: { status: AnyStatus; className?: string }) {
  const entry = MAP[status];
  return (
    <Badge tone={entry.tone} icon={ICONS[entry.icon]} className={className}>
      {entry.label}
    </Badge>
  );
}
