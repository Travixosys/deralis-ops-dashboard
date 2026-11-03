"use client";

import { LANGS, setLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useLang, useT } from "./lang-provider";

/**
 * Language switch, the choice remembered. Phones get a single 44px button naming the other language
 * (the bars are full at 375px); wider screens show FR | EN with the active one underlined in signal orange.
 * `tone="rail"` sits on the navy rail, `tone="page"` on the pale start page; `compact` (desktop sidebar) is narrower.
 */
export function LangToggle({ tone = "page", compact = false, className }: { tone?: "rail" | "page"; compact?: boolean; className?: string }) {
  const lang = useLang();
  const t = useT();
  const other = lang === "fr" ? "en" : "fr";
  const idle = tone === "rail" ? "text-rail-muted hover:text-rail-ink" : "text-muted-ink hover:text-ink";
  const active = tone === "rail" ? "text-rail-ink" : "text-ink";
  return (
    <div role="group" aria-label={t.langSwitch.group} className={cn("flex h-11 shrink-0 items-center", className)} data-lang-toggle={lang}>
      <button
        type="button"
        lang={other}
        aria-label={other === "fr" ? t.langSwitch.toFr : t.langSwitch.toEn}
        onClick={() => setLang(other)}
        className={cn("flex h-11 w-11 items-center justify-center rounded-lg text-[13px] font-semibold uppercase tracking-[0.04em] transition-colors sm:hidden", idle)}
        data-lang={other}
      >
        {other}
      </button>
      {LANGS.map((l, i) => (
        <span key={l} className="hidden items-center sm:flex">
          {i > 0 && (
            <span aria-hidden className={cn("text-[12px]", tone === "rail" ? "text-rail-muted/50" : "text-control")}>
              |
            </span>
          )}
          <button
            type="button"
            lang={l}
            aria-label={l === "fr" ? t.langSwitch.fr : t.langSwitch.en}
            aria-pressed={lang === l}
            onClick={() => setLang(l)}
            className={cn(
              "flex items-center justify-center text-[13px] font-semibold uppercase tracking-[0.04em] transition-colors",
              compact ? "h-8 w-7" : "h-9 w-8",
              lang === l ? cn(active, "underline decoration-signal decoration-2 underline-offset-[6px]") : idle
            )}
            data-lang={l}
          >
            {l}
          </button>
        </span>
      ))}
    </div>
  );
}
