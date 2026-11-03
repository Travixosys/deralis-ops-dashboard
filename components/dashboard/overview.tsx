"use client";

import Link from "next/link";
import { Inbox, ShieldCheck, Siren, UserCheck, type LucideIcon } from "lucide-react";
import { CompletedChart } from "@/components/dashboard/completed-chart";
import { KeyTag } from "@/components/ops/key-tag";
import { KeyBoard, boardSummary } from "@/components/ops/key-board";
import { PageTitle, Panel, Skeleton } from "@/components/ops/ui";
import { StatusBadge } from "@/components/status-badge";
import { openJob, useOps, type OpsState } from "@/lib/store";
import { useNow } from "@/lib/use-now";
import { clientById, memberName } from "@/lib/seed";
import { cn } from "@/lib/utils";
import type { Job } from "@/lib/types";
import { cap, type Dict } from "@/lib/i18n";
import { useT } from "@/components/lang-provider";

function hoursSince(iso: string, now: number) {
  return Math.max(1, Math.round((now - new Date(iso).getTime()) / 3_600_000));
}

/** The screen's finding, in one sentence: what needs a decision and who can take it. */
function finding(ops: OpsState, now: number, t: Dict): string {
  const incidents = ops.jobs.filter((j) => j.status === "incident");
  const waiting = ops.jobs.filter((j) => j.status !== "completed" && !j.assigneeId);
  const { free } = boardSummary(ops);
  const freeText = t.dash.freeText(free);
  if (incidents.length > 0) {
    const first = incidents[0];
    const since = ops.activity.filter((a) => a.jobId === first.id && a.to === "incident").at(-1)?.timestamp;
    const where = t.tx(first.location).split(",").slice(-1)[0].trim();
    const head = t.dash.incidentHead(incidents.length, clientById(first.clientId).name, where);
    return `${head}${incidents.length === 1 && since ? t.dash.reportedHoursAgo(hoursSince(since, now)) : ""}. ${cap(freeText)}.`;
  }
  if (waiting.length > 0) return `${t.dash.waitingHead(waiting.length)} ${cap(freeText)}.`;
  const next = ops.jobs
    .filter((j) => j.status === "pending")
    .sort((a, b) => +new Date(a.scheduledStart) - +new Date(b.scheduledStart))[0];
  return `${t.dash.allClear}${next ? t.dash.nextShift(t.time(next.scheduledStart)) : ""}`;
}

function StatusStrip({ ops }: { ops: OpsState }) {
  const t = useT();
  const k = t.dash.kpi;
  const incidents = ops.jobs.filter((j) => j.status === "incident").length;
  const waiting = ops.jobs.filter((j) => j.status !== "completed" && !j.assigneeId).length;
  const running = ops.jobs.filter((j) => j.status === "in_progress").length;
  const { onDuty, free } = boardSummary(ops);
  // Each figure wears its state's colour as an accent (top edge and icon), never as a full fill; only an open
  // incident warms its whole card, because that is the one thing that needs a decision now.
  const cells: { label: string; value: string; unit: string; hint: string; icon: LucideIcon; tone: string; alert: boolean; testId: string }[] = [
    { label: k.incidents, value: String(incidents), unit: "", hint: incidents > 0 ? k.incidentsHot : k.incidentsNone, icon: Siren, tone: "var(--negative)", alert: incidents > 0, testId: "kpi-incidents" },
    { label: k.waiting, value: String(waiting), unit: "", hint: waiting > 0 ? k.waitingSome : k.waitingNone, icon: Inbox, tone: "var(--waiting)", alert: false, testId: "kpi-waiting" },
    { label: k.running, value: String(running), unit: "", hint: k.runningHint, icon: ShieldCheck, tone: "var(--running)", alert: false, testId: "kpi-running" },
    { label: k.free, value: String(free), unit: k.freeUnit(onDuty), hint: free > 0 ? k.freeSome : k.freeNone, icon: UserCheck, tone: "var(--covered)", alert: false, testId: "kpi-free" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {cells.map((c) => (
        <div
          key={c.label}
          className={cn(
            "relative overflow-hidden rounded-[12px] border bg-sheet px-4 pb-3.5 pt-4 shadow-[0_1px_2px_rgba(17,26,43,0.06),0_4px_14px_-6px_rgba(17,26,43,0.10)]",
            c.alert && "border-negative/30 bg-negative-tint"
          )}
          style={{ boxShadow: `inset 0 3px 0 ${c.tone}, 0 1px 2px rgba(17,26,43,0.06), 0 4px 14px -6px rgba(17,26,43,0.10)` }}
          data-testid={c.testId}
        >
          <div className="flex items-start justify-between gap-2">
            <dt className={cn("text-[13px] font-medium", c.alert ? "text-negative-ink" : "text-muted-ink")}>{c.label}</dt>
            <span
              aria-hidden
              className="flex h-8 w-8 flex-none items-center justify-center rounded-lg"
              style={{ background: `color-mix(in srgb, ${c.tone} 14%, white)`, color: c.tone }}
            >
              <c.icon className="h-[18px] w-[18px]" strokeWidth={2} />
            </span>
          </div>
          <dd className="-mt-1 flex items-baseline">
            <span className={cn("num text-[30px] font-bold leading-9 tracking-[-0.02em]", c.alert && "text-negative-ink")}>{c.value}</span>
            {c.unit && <span className="num ml-1 text-[13px] text-muted-ink">{c.unit}</span>}
          </dd>
          <dd className={cn("mt-0.5 text-[12.5px]", c.alert ? "font-medium text-negative-ink" : "text-muted-ink")}>{c.hint}</dd>
        </div>
      ))}
    </dl>
  );
}

function QueueRow({ job, ops, now }: { job: Job; ops: OpsState; now: number }) {
  const t = useT();
  const incident = job.status === "incident";
  const since = incident ? ops.activity.filter((a) => a.jobId === job.id && a.to === "incident").at(-1)?.timestamp : job.createdAt;
  return (
    <li
      className={cn("flex flex-col gap-3 border-t px-4 py-3.5 sm:flex-row sm:items-center", incident ? "bg-negative-tint/60" : "bg-waiting-tint/60")}
      style={{ boxShadow: `inset 3px 0 0 ${incident ? "var(--negative)" : "var(--waiting)"}` }}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <KeyTag clientId={job.clientId} className="mt-0.5" />
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-medium leading-5">
            <StatusBadge status={job.status} unassigned={!job.assigneeId} />
            <span>{clientById(job.clientId).name}</span>
          </p>
          <p className="mt-1 text-[14px] leading-5">
            {t.type[job.type]}, {t.tx(job.location)}
          </p>
          <p className="mt-0.5 text-[13px] leading-5 text-muted-ink">
            {incident
              ? t.common.onSite(memberName(job.assigneeId), since ? t.relative(since, new Date(now)) : undefined)
              : t.dash.queue.requestLine(t.slot(job.scheduledStart, new Date(now)), t.in(job.scheduledStart, new Date(now)), since ? t.relative(since, new Date(now)) : "")}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => openJob(job.id)}
        className={cn(
          "inline-flex min-h-11 flex-none items-center justify-center rounded-md px-3.5 text-[14px] font-medium transition-colors sm:min-h-9",
          incident ? "bg-ink text-sheet hover:bg-ink/85" : "bg-sheet border border-control hover:bg-raised"
        )}
        data-testid={`queue-open-${job.id}`}
      >
        {incident ? t.dash.queue.handle : t.dash.queue.assign}
      </button>
    </li>
  );
}

function ActionQueue({ ops, now }: { ops: OpsState; now: number }) {
  const t = useT();
  const items = [...ops.jobs.filter((j) => j.status === "incident"), ...ops.jobs.filter((j) => j.status !== "completed" && j.status !== "incident" && !j.assigneeId)];
  return (
    <Panel title={t.dash.queue.title} meta={<span className="num">{items.length === 0 ? t.dash.queue.none : t.dash.queue.count(items.length)}</span>} testId="action-queue">
      {items.length === 0 ? (
        <p className="border-t px-4 py-4 text-[14px] text-muted-ink">
          {t.dash.queue.empty}
        </p>
      ) : (
        <ul>
          {items.map((job) => (
            <QueueRow key={job.id} job={job} ops={ops} now={now} />
          ))}
        </ul>
      )}
    </Panel>
  );
}

function ShiftBar({ job, now }: { job: Job; now: number }) {
  const t = useT();
  const start = new Date(job.scheduledStart).getTime();
  const end = new Date(job.scheduledEnd).getTime();
  const ratio = Math.min(1, Math.max(0, (now - start) / (end - start)));
  return (
    <div className="w-full">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-raised border border-rule" aria-hidden>
        <div className={cn("h-full rounded-full", job.status === "incident" ? "bg-negative" : "bg-running")} style={{ width: `${ratio * 100}%` }} />
      </div>
      <div className="num mt-1 flex justify-between text-[12px] text-muted-ink">
        <span>{t.time(job.scheduledStart)}</span>
        <span>{t.agent.ends(t.time(job.scheduledEnd))}</span>
      </div>
    </div>
  );
}

function LiveMissions({ ops, now }: { ops: OpsState; now: number }) {
  const t = useT();
  const live = ops.jobs
    .filter((j) => j.status === "in_progress" || j.status === "incident")
    .sort((a, b) => +new Date(a.scheduledEnd) - +new Date(b.scheduledEnd));
  return (
    <Panel title={t.dash.live.title} meta={<span className="num">{t.dash.live.meta(live.length)}</span>}>
      {live.length === 0 ? (
        <p className="border-t px-4 py-4 text-[14px] text-muted-ink">{t.dash.live.empty}</p>
      ) : (
        <ul>
          {live.map((job) => (
            <li key={job.id} className="border-t" style={{ boxShadow: `inset 3px 0 0 ${job.status === "incident" ? "var(--negative)" : "var(--running)"}` }}>
              <button
                type="button"
                onClick={() => openJob(job.id)}
                className="grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-4 py-3 text-left hover:bg-raised sm:grid-cols-[auto_minmax(0,1fr)_150px_180px]"
              >
                <KeyTag clientId={job.clientId} />
                <span className="min-w-0">
                  <span className="block text-[14px] font-medium leading-5">{t.tx(job.location)}</span>
                  <span className="block text-[13px] leading-5 text-muted-ink">
                    {t.type[job.type]} · {clientById(job.clientId).name}
                  </span>
                </span>
                <span className="col-start-2 truncate text-[13px] sm:col-start-auto">
                  {job.status === "incident" ? <span className="font-medium text-negative-ink">{t.dash.live.incident}</span> : null}
                  {memberName(job.assigneeId)}
                </span>
                <span className="col-start-2 sm:col-start-auto">
                  <ShiftBar job={job} now={now} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function Upcoming({ ops, now }: { ops: OpsState; now: number }) {
  const t = useT();
  const horizon = now + 24 * 3_600_000;
  const all = ops.jobs
    .filter((j) => j.status === "pending" && new Date(j.scheduledStart).getTime() <= horizon)
    .sort((a, b) => +new Date(a.scheduledStart) - +new Date(b.scheduledStart));
  const rows = all.slice(0, 6);
  return (
    <Panel
      title={t.dash.upcoming.title}
      meta={
        <Link href="/jobs" className="inline-flex min-h-11 items-center font-medium text-ink underline decoration-control underline-offset-4 hover:decoration-ink md:min-h-0">
          {t.dash.upcoming.all}
        </Link>
      }
    >
      {rows.length === 0 ? (
        <p className="border-t px-4 py-4 text-[14px] text-muted-ink">{t.dash.upcoming.empty}</p>
      ) : (
        <ul>
          {rows.map((job) => (
            <li key={job.id} className="border-t">
              <button type="button" onClick={() => openJob(job.id)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-raised">
                <span className="w-[86px] flex-none">
                  <span className="num block text-[15px] font-semibold leading-5">{t.slot(job.scheduledStart, new Date(now))}</span>
                  <span className="num block text-[12px] leading-4 text-muted-ink">{t.in(job.scheduledStart, new Date(now))}</span>
                </span>
                <KeyTag clientId={job.clientId} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] leading-5">
                    {t.type[job.type]}, {t.tx(job.location)}
                  </span>
                  <span className="block truncate text-[13px] leading-5 text-muted-ink">{job.assigneeId ? memberName(job.assigneeId) : t.common.noAgent}</span>
                </span>
                {!job.assigneeId && <StatusBadge status={job.status} unassigned />}
              </button>
            </li>
          ))}
        </ul>
      )}
      {all.length > rows.length && <p className="num border-t px-4 py-2.5 text-[13px] text-muted-ink">{t.dash.upcoming.more(all.length - rows.length)}</p>}
    </Panel>
  );
}

export function Overview() {
  const ops = useOps();
  const now = useNow();
  const t = useT();

  if (!ops || !now) {
    return (
      <div className="space-y-6" aria-busy="true">
        <PageTitle title={t.dash.title} sub={t.dash.loading} />
        <Skeleton className="h-[86px]" />
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-64 lg:col-span-8" />
          <Skeleton className="h-64 lg:col-span-4" />
        </div>
      </div>
    );
  }

  const { onDuty, free } = boardSummary(ops);

  return (
    <div className="space-y-6">
      <PageTitle
        title={t.dash.title}
        sub={<span data-testid="finding">{finding(ops, now, t)}</span>}
        right={<span className="num">{t.dash.situation(t.time(new Date(now).toISOString()))}</span>}
      />
      <StatusStrip ops={ops} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ActionQueue ops={ops} now={now} />
        </div>
        <div className="lg:col-span-4 lg:col-start-9 lg:row-span-3 lg:row-start-1">
          <Panel title={t.common.board} meta={<span className="num">{t.common.boardMeta(free, onDuty)}</span>} className="lg:sticky lg:top-0">
            <KeyBoard ops={ops} />
          </Panel>
        </div>
        <div className="lg:col-span-8">
          <CompletedChart ops={ops} />
        </div>
        <div className="lg:col-span-8">
          <LiveMissions ops={ops} now={now} />
        </div>
        <div className="lg:col-span-8">
          <Upcoming ops={ops} now={now} />
        </div>
      </div>
    </div>
  );
}
