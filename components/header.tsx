"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SidebarContent } from "@/components/sidebar";
import { Mark } from "@/components/ops/mark";
import { LangToggle } from "@/components/lang-toggle";
import { useT } from "@/components/lang-provider";

/** Phone only: the frame becomes a top bar with the menu, the product and the current screen. */
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const t = useT();
  const title = t.meta.pages[pathname] ?? t.nav.dashboard;

  return (
    <header className="flex h-14 flex-none items-center gap-2 bg-rail px-2 text-rail-ink md:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button type="button" className="flex h-11 w-11 items-center justify-center rounded-lg text-rail-ink hover:bg-rail-2">
            <Menu className="h-5 w-5" aria-hidden />
            <span className="sr-only">{t.nav.openMenu}</span>
          </button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[280px] border-r-0 bg-rail p-0" closeLabel={t.common.close}>
          <SheetTitle className="sr-only">{t.nav.menu}</SheetTitle>
          <SidebarContent onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <Mark size={24} />
      <p className="min-w-0 flex-1 truncate text-[15px] font-semibold">
        Deralis Ops <span className="font-normal text-rail-muted">· {title}</span>
      </p>
      <LangToggle tone="rail" />
    </header>
  );
}
