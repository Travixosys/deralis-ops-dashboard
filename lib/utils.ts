import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Dates, times and durations are formatted by the active dictionary (lib/i18n.ts): t.time, t.slot, t.range, t.relative, t.in.
