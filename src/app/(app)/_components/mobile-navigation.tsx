"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { T, useGT, useLocaleDirection } from "gt-next";
import { Brand } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { AppNavigation } from "./app-navigation";

export function MobileNavigation({ role, business, children }: { role: string; business: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const gt = useGT();
  const direction = useLocaleDirection();

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const close = () => setOpen(false);
    const closeOnDesktop = () => { if (desktop.matches) close(); };
    desktop.addEventListener("change", closeOnDesktop);
    window.addEventListener("popstate", close);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      window.removeEventListener("popstate", close);
    };
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button type="button" variant="ghost" data-slot="sheet-trigger" className="size-11 p-0 lg:hidden" aria-label={gt("Open navigation")}>
          <Menu aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent dir={direction} aria-describedby={undefined}>
        <div className="flex shrink-0 items-center justify-between gap-2 px-4 pt-4">
          <Brand compact />
          <SheetTitle className="sr-only"><T>Primary navigation</T></SheetTitle>
          <SheetClose asChild>
            <Button type="button" variant="ghost" className="size-11 p-0" aria-label={gt("Close navigation")}>
              <X aria-hidden="true" />
            </Button>
          </SheetClose>
        </div>
        <div className="shrink-0 border-b border-border px-4 pt-2 pb-3">{business}</div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
          <AppNavigation role={role} onNavigate={() => setOpen(false)} />
        </div>
        <div className="shrink-0 border-t border-border px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
