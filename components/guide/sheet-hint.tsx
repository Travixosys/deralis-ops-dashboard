"use client";

import { Check } from "lucide-react";
import { STEPS, progress } from "@/lib/guide";
import type { OpsState } from "@/lib/store";
import type { Job } from "@/lib/types";
import { useT } from "@/components/lang-provider";

/** Inside the mission sheet: the guided step that concerns this mission, updated the moment it is done. */
export function SheetHint({ job, ops }: { job: Job; ops: OpsState }) {
  const t = useT();
  const { done, count, total, next } = progress(ops);
  const index = next ? STEPS.findIndex((s) => s.id === next.id) + 1 : 0;

  let text: string | null = null;
  if (next?.id === "relay" && job.status === "incident") text = t.guide.hintRelay;
  if (next?.id === "close" && job.status === "incident") text = t.guide.hintClose;
  if (next?.id === "open" && job.status === "incident") text = null;
  if (next?.id === "assign" && job.simulated && !job.assigneeId) text = t.guide.hintAssign;

  const justDone =
    (job.status === "completed" && done.close && job.simulated !== true && ops.activity.some((a) => a.jobId === job.id && a.byVisitor && a.from === "incident")) ||
    (job.simulated && job.assigneeId && done.assign);

  if (!text && !justDone) return null;

  return (
    <div className="rounded-md border border-dashed px-3 py-2.5 text-sm leading-5" data-testid="sheet-hint" role="status">
      {text ? (
        <p>
          <span className="font-semibold">{t.guide.hintStep(index, total)}</span>{" "}
          {text}
        </p>
      ) : (
        <p className="flex items-center gap-2">
          <Check className="h-4 w-4 flex-none" aria-hidden />
          <span>
            <span className="font-semibold">{t.guide.stepDone}</span> {t.guide.stepCount(count, total)}
            {next ? t.guide.nextStep(t.guide.steps[next.id].title) : t.guide.allDone}
          </span>
        </p>
      )}
    </div>
  );
}
