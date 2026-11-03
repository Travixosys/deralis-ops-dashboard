"use client";

import { createContext, useContext, useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { DICTS, clientLang, subscribeLang, type Dict, type Lang } from "@/lib/i18n";

const LangContext = createContext<Lang>("fr");

/**
 * Renders the server and hydration passes in French, then switches to the visitor's language
 * (see lib/i18n.ts). Keeps <html lang>, the tab title and the meta description in step.
 */
export function LangProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribeLang, clientLang, () => "fr" as Lang);
  const pathname = usePathname();

  useEffect(() => {
    // The hydration pass is French: reveal the page only once it shows the visitor's language.
    if (lang !== clientLang()) return;
    const root = document.documentElement;
    root.lang = lang;
    root.removeAttribute("data-lang-pending");
  }, [lang]);

  useEffect(() => {
    if (lang !== clientLang()) return;
    const { meta } = DICTS[lang];
    const page = meta.pages[pathname];
    const title = page ? `${page} · Deralis Ops` : meta.title;
    const apply = () => {
      if (document.title !== title) document.title = title;
      const tag = document.querySelector('meta[name="description"]');
      if (tag && tag.getAttribute("content") !== meta.description) tag.setAttribute("content", meta.description);
    };
    apply();
    // Route metadata (French) can land in <head> after this effect: put the visitor's language back.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["content"] });
    return () => observer.disconnect();
  }, [lang, pathname]);

  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useLang(): Lang {
  return useContext(LangContext);
}

/** The active dictionary: `const t = useT()`, then `t.start.h1`, `t.slot(iso)`, `t.tx(job.notes)`. */
export function useT(): Dict {
  return DICTS[useContext(LangContext)];
}
