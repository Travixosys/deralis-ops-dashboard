"use client";

import type { Priority } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useT } from "@/components/lang-provider";

// Priority is words, not a second set of coloured blocks: only "Critique" carries the signal colour.
const priorityStyles: Record<Priority, string> = {
  low: "text-muted-ink",
  medium: "text-muted-ink",
  high: "text-ink font-semibold",
  critical: "text-negative-ink font-semibold",
};

export function PriorityBadge({ priority, className }: { priority: Priority; className?: string }) {
  const t = useT();
  return (
    <span className={cn("inline-flex flex-none items-center whitespace-nowrap text-[13px]", priorityStyles[priority], className)}>
      {t.priority[priority]}
    </span>
  );
}
