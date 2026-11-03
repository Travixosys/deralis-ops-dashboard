import type { JobStatus, JobType, Priority } from "./types";
import { bi } from "./i18n";

// Labels shown to the visitor live in the dictionaries (lib/i18n.ts: status, type, priority, availability).

export const STATUS_ORDER: Record<JobStatus, number> = {
  incident: 0,
  in_progress: 1,
  pending: 2,
  completed: 3,
};

export const PRIORITY_ORDER: Record<Priority, number> = {
  low: 0,
  medium: 1,
  high: 2,
  critical: 3,
};

export const JOB_TYPES: JobType[] = ["patrol", "access", "alarm", "escort", "post"];
export const STATUSES: JobStatus[] = ["incident", "in_progress", "pending", "completed"];
export const PRIORITIES: Priority[] = ["critical", "high", "medium", "low"];

/** The visitor, as the actor written in the activity log. */
export const VISITOR = bi((t) => t.log.visitor);
