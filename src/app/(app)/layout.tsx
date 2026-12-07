import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { SignOut } from "@/auth/components";
import { requireSession } from "@/auth/server";
import { getTenantContext } from "@/db/tenant";
import { getWorkspaceSummary } from "@/db/workspace";
import { Building2, ChevronsUpDown } from "lucide-react";
import { T } from "gt-next";
import { Brand } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import { LocalePicker } from "@/app/_components/locale-picker";
import { ThemeToggle } from "@/components/theme-toggle";
import { AppNavigation, WorkspaceLocation } from "./_components/app-navigation";
import { MobileNavigation } from "./_components/mobile-navigation";

type AppLayoutProps = {
  children: ReactNode;
};

export default async function AppLayout({ children }: AppLayoutProps) {
  await requireSession();
  if (!await getTenantContext()) redirect("/onboarding");
  const workspace = await getWorkspaceSummary();
  const business = (
    <Button asChild variant="outline" className="w-full justify-start bg-transparent text-start">
      <Link href="/join" prefetch={false}>
        <Building2 aria-hidden="true" />
        <bdi dir="auto" className="min-w-0 flex-1 wrap-anywhere">{workspace.name}</bdi>
        <ChevronsUpDown aria-hidden="true" className="text-ink-muted" />
        <span className="sr-only"><T>Switch business</T></span>
      </Link>
    </Button>
  );
  return (
    <div className="min-h-dvh bg-page lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a
        className="sr-only rounded bg-primary px-4 py-3 font-semibold text-on-primary focus:not-sr-only focus:absolute focus:top-4 focus:start-4 focus:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        href="#main-content"
      >
        <T>Skip to content</T>
      </a>
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto border-e border-border bg-sidebar lg:flex lg:flex-col">
        <Link
          className="px-5 pt-5 pb-4 focus-visible:outline-offset-[-4px]"
          href="/dashboard"
        >
          <Brand compact />
        </Link>
        <div className="mx-3 border-b border-border pb-4">{business}</div>
        <div className="flex-1 px-3 py-4">
          <AppNavigation role={workspace.role} />
        </div>
        <div className="mx-3 border-t border-border py-3">
          <SignOut />
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex min-h-14 items-center gap-2 border-b border-border bg-page px-3 py-1.5 sm:px-6 lg:px-8">
          <MobileNavigation role={workspace.role} business={business}><SignOut /></MobileNavigation>
          <div className="min-w-0 flex-1">
            <bdi dir="auto" className="block min-w-0 truncate text-xs text-ink-muted lg:hidden">{workspace.name}</bdi>
            <WorkspaceLocation />
          </div>
          <div className="ms-auto flex shrink-0 items-center gap-2">
            <ThemeToggle />
            <div className="hidden min-[390px]:block"><LocalePicker /></div>
          </div>
        </header>
        <div className="flex justify-end border-b border-border px-3 py-1.5 min-[390px]:hidden">
          <LocalePicker />
        </div>
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl px-4 py-6 outline-none sm:px-6 sm:py-8 lg:px-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
