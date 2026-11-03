"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { MissionTable } from "./mission-table";
import { PageTitle, Skeleton } from "@/components/ops/ui";
import { useOps } from "@/lib/store";
import { clientById, memberName } from "@/lib/seed";
import { cn } from "@/lib/utils";
import { DICTS, txt } from "@/lib/i18n";
import type { Job } from "@/lib/types";
import { useT } from "@/components/lang-provider";

type Tab = "all" | "incident" | "waiting" | "in_progress" | "pending" | "completed";

// Tab labels and empty states: t.jobs.tabs[id], t.jobs.empty[id].
const TABS: { id: Tab; test: (j: Job) => boolean }[] = [
  { id: "all", test: () => true },
  { id: "incident", test: (j) => j.status === "incident" },
  { id: "waiting", test: (j) => j.status !== "completed" && !j.assigneeId },
  { id: "in_progress", test: (j) => j.status === "in_progress" },
  { id: "pending", test: (j) => j.status === "pending" && !!j.assigneeId },
  { id: "completed", test: (j) => j.status === "completed" },
];

export function JobsList() {
  const ops = useOps();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const t = useT();

  const searched = useMemo(() => {
    const jobs = ops?.jobs ?? [];
    if (!search) return jobs;
    const q = search.toLocaleLowerCase(t.lang);
    // A site matches in either language, so a search typed before switching still finds it.
    return jobs.filter((j) =>
      [
        j.reference,
        clientById(j.clientId).name,
        clientById(j.clientId).short,
        txt(j.location, "fr"),
        txt(j.location, "en"),
        j.assigneeId ? memberName(j.assigneeId) : `${DICTS.fr.common.noAgent} ${DICTS.en.common.noAgent}`,
      ]
        .join(" ")
        .toLocaleLowerCase(t.lang)
        .includes(q)
    );
  }, [ops, search, t.lang]);

  const current = TABS.find((tb) => tb.id === tab)!;
  const filtered = searched.filter(current.test);

  return (
    <div className="space-y-5">
      <PageTitle
        title={t.jobs.title}
        sub={t.jobs.sub}
      />

      <div className="border-b">
        <div role="tablist" aria-label={t.jobs.filter} className="-mb-px flex gap-5 overflow-x-auto">
          {TABS.map((tb) => {
            const n = searched.filter(tb.test).length;
            const active = tb.id === tab;
            return (
              <button
                key={tb.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(tb.id)}
                className={cn(
                  "inline-flex min-h-11 flex-none items-center gap-1.5 border-b-2 text-[14px] transition-colors",
                  active ? "border-ink font-medium text-ink" : "border-transparent text-muted-ink hover:text-ink"
                )}
              >
                {t.jobs.tabs[tb.id]}
                <span className={cn("num text-[13px]", tb.id === "incident" && n > 0 ? "font-semibold text-negative-ink" : "text-muted-ink")}>{ops ? n : ""}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-[320px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-ink" aria-hidden />
          <input
            type="search"
            placeholder={t.jobs.placeholder}
            aria-label={t.jobs.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 w-full rounded-md bg-sheet pl-9 pr-3 text-[16px] border border-control placeholder:text-muted-ink focus:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--ink)] md:h-9 md:text-[14px]"
          />
        </div>
        <p className="num text-[13px] text-muted-ink">
          {ops ? t.jobs.count(filtered.length) : ""}
        </p>
      </div>

      {ops ? (
        <MissionTable jobs={filtered} empty={search ? t.jobs.noMatch(search) : t.jobs.empty[tab]} />
      ) : (
        <div className="space-y-2" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      )}
    </div>
  );
}
