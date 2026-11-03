import type { OpsState } from "./store";

export type StepId = "open" | "relay" | "close" | "assign";

export interface GuideStep {
  id: StepId;
  href: string;
}

/**
 * The guided journey: four real actions, each checked against the demo state, never a "mark done" click.
 * Titles, actions, expected results and button labels are in the dictionaries: t.guide.steps[id].
 */
export const STEPS: GuideStep[] = [
  { id: "open", href: "/dashboard" },
  { id: "relay", href: "/dashboard" },
  { id: "close", href: "/dashboard" },
  { id: "assign", href: "/jobs" },
];

export function stepDone(state: OpsState | null): Record<StepId, boolean> {
  if (!state) return { open: false, relay: false, close: false, assign: false };
  const mine = state.activity.filter((a) => a.byVisitor);
  return {
    open: state.openedIncidents.length > 0,
    relay: mine.some((a) => a.type === "assignee_changed" && a.onIncident),
    close: mine.some((a) => a.type === "status_change" && a.from === "incident" && a.to === "completed"),
    assign: state.jobs.some((j) => j.simulated && j.assigneeId !== ""),
  };
}

export function progress(state: OpsState | null) {
  const done = stepDone(state);
  const count = STEPS.filter((s) => done[s.id]).length;
  const next = STEPS.find((s) => !done[s.id]) ?? null;
  return { done, count, total: STEPS.length, next };
}
