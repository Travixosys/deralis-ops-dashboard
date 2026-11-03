import type { Job, TeamMember } from "./types";
import { currentJob, isFree } from "./store";
import { clientById } from "./seed";
import type { Dict } from "./i18n";

export type AgentKind = "free" | "busy" | "incident" | "break" | "off";

/** How an agent stands right now, in the words the assignment list and the team page use. */
export function agentState(member: TeamMember, jobs: Job[], t: Dict): { label: string; free: boolean; kind: AgentKind; job?: Job } {
  if (member.availability === "on_break") return { label: t.availability.on_break, free: false, kind: "break", job: currentJob(member.id, jobs) };
  if (member.availability === "off_duty") return { label: t.availability.off_duty, free: false, kind: "off" };
  if (isFree(member, jobs)) return { label: t.agent.free, free: true, kind: "free" };
  const job = currentJob(member.id, jobs);
  if (job?.status === "incident") return { label: t.agent.onIncidentAt(clientById(job.clientId).short), free: false, kind: "incident", job };
  return { label: job ? t.agent.onJobAt(clientById(job.clientId).short) : t.agent.onJob, free: false, kind: "busy", job };
}
