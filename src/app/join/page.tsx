import { getGT } from "gt-next/server";
import type { Metadata } from "next";
import { safeServerError } from "@/diagnostics/server";
import { T } from "gt-next";
import { SignOut } from "@/auth/components";
import { OrganizationActivation } from "@/auth/organization-activation";
import { requireSession } from "@/auth/server";
import { getStaffAccessOrganizations } from "@/auth/staff";
import { Brand, PageHeader, Panel } from "@/components/workspace";
import { buttonVariants } from "@/components/ui/button";
import { LocalePicker } from "@/app/_components/locale-picker";
import { ThemeToggle } from "@/components/theme-toggle";

export async function generateMetadata(): Promise<Metadata> {
  const gt = await getGT();
  return { title: gt("Staff access") };
}

export default async function StaffAccessPage() {
  const { userId } = await requireSession();
  let memberships;
  try {
    memberships = await getStaffAccessOrganizations(userId);
  } catch (error) {
    throw safeServerError("Staff access unavailable.", error);
  }
  return (
    <main className="mx-auto min-h-dvh max-w-2xl space-y-6 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4"><Brand compact /><div className="flex flex-wrap items-center gap-2"><ThemeToggle /><LocalePicker /><SignOut /></div></header>
      <PageHeader title={<T>Staff access</T>} description={<T>Share your account ID with the business owner or admin so they can add you. They must assign a business role before you can open the workspace.</T>} />
      <Panel><p className="text-xs font-medium text-ink-muted"><T>Your account ID</T></p><p className="mt-3 break-all font-mono text-sm" dir="ltr">{userId}</p></Panel>
      <Panel aria-labelledby="join-businesses" className="p-0 sm:p-0">
        <h2 id="join-businesses" className="border-b border-border px-4 py-3 text-sm font-semibold"><T>Your businesses</T></h2>
        {memberships.length === 0 ? <p className="p-4 text-sm leading-6 text-ink-muted"><T>You have not joined a business yet. Ask the owner or admin to add your account, then reload this page.</T></p>
          : <ul className="divide-y divide-border">{memberships.map((organization) => (
            <li key={organization.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <h3 className="min-w-0 text-sm font-semibold wrap-anywhere"><bdi dir="auto">{organization.name}</bdi></h3>
              <OrganizationActivation organizationId={organization.id} />
            </li>
          ))}</ul>}
      </Panel>
      <a href="/join" className={buttonVariants({ variant: "outline" })}><T>Reload staff access</T></a>
    </main>
  );
}
