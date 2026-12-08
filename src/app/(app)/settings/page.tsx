import { getGT } from "gt-next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { T } from "gt-next";
import { getWorkspaceSummary } from "@/db/workspace";
import { hasPermission } from "@/auth/permissions";
import { ArrowUpRight, ContactRound, Package, Scale, Users, Building2, Warehouse } from "lucide-react";
import { PageHeader, Panel } from "@/components/workspace";

export async function generateMetadata(): Promise<Metadata> {
  const gt = await getGT();
  return { title: gt("Settings") };
}

export default async function SettingsPage() {
  const { role } = await getWorkspaceSummary();
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title={<T>Settings</T>} />
      <Panel aria-labelledby="settings-catalogue" className="divide-y divide-border p-0 sm:p-0">
          <h2 id="settings-catalogue" className="px-4 py-3 text-sm font-semibold"><T>Catalogue</T></h2>
          <Link href="/products" prefetch={false} className="flex items-center gap-3 p-4 hover:bg-page focus-visible:outline-offset-[-3px]">
            <Package className="size-4 shrink-0 text-ink-muted" aria-hidden="true" /><div className="flex-1"><p className="text-sm font-semibold"><T>Products</T></p><p className="mt-1 text-sm leading-6 text-ink-muted"><T>Names, product codes, and active goods.</T></p></div><ArrowUpRight className="size-4 shrink-0 text-ink-muted rtl:-scale-x-100" aria-hidden="true" />
          </Link>
          <Link href="/settings/catalog" prefetch={false} className="flex items-center gap-3 p-4 hover:bg-page focus-visible:outline-offset-[-3px]">
            <Scale className="size-4 shrink-0 text-ink-muted" aria-hidden="true" /><div className="flex-1"><p className="text-sm font-semibold"><T>Units and product categories</T></p><p className="mt-1 text-sm leading-6 text-ink-muted"><T>Your weight measures and product groups.</T></p></div><ArrowUpRight className="size-4 shrink-0 text-ink-muted rtl:-scale-x-100" aria-hidden="true" />
          </Link>
      </Panel>
      <Panel aria-labelledby="settings-business" className="divide-y divide-border p-0 sm:p-0">
          <h2 id="settings-business" className="px-4 py-3 text-sm font-semibold"><T>People & business</T></h2>
          {hasPermission(role, "suppliers.read") && <Link href="/suppliers" prefetch={false} className="flex items-center gap-3 p-4 hover:bg-page focus-visible:outline-offset-[-3px]">
            <ContactRound className="size-4 shrink-0 text-ink-muted" aria-hidden="true" /><div className="min-w-0 flex-1"><p className="text-sm font-semibold"><T>Suppliers</T></p><p className="mt-1 text-sm leading-6 text-ink-muted"><T>Purchase contacts and payment terms.</T></p></div><ArrowUpRight className="size-4 shrink-0 text-ink-muted rtl:-scale-x-100" aria-hidden="true" />
          </Link>}
          <Link href="/settings/warehouse" prefetch={false} className="flex items-center gap-3 p-4 hover:bg-page focus-visible:outline-offset-[-3px]">
            <Warehouse className="size-4 shrink-0 text-ink-muted" aria-hidden="true" /><div className="min-w-0 flex-1"><p className="text-sm font-semibold"><T>Warehouse</T></p><p className="mt-1 text-sm leading-6 text-ink-muted"><T>Your stock location for purchases and receipts.</T></p></div><ArrowUpRight className="size-4 shrink-0 text-ink-muted rtl:-scale-x-100" aria-hidden="true" />
          </Link>
          {hasPermission(role, "staff.read") && <Link href="/settings/staff" prefetch={false} className="flex items-center gap-3 p-4 hover:bg-page focus-visible:outline-offset-[-3px]">
            <Users className="size-4 shrink-0 text-ink-muted" aria-hidden="true" /><div className="flex-1"><p className="text-sm font-semibold"><T>Manage staff</T></p><p className="mt-1 text-sm leading-6 text-ink-muted"><T>Owners and admins can manage staff membership and business roles.</T></p></div><ArrowUpRight className="size-4 shrink-0 text-ink-muted rtl:-scale-x-100" aria-hidden="true" />
          </Link>}
          <Link href="/join" prefetch={false} className="flex items-center gap-3 p-4 hover:bg-page focus-visible:outline-offset-[-3px]">
            <Building2 className="size-4 shrink-0 text-ink-muted" aria-hidden="true" /><div className="flex-1"><p className="text-sm font-semibold"><T>Staff access and business selection</T></p><p className="mt-1 text-sm leading-6 text-ink-muted"><T>Open a business you belong to.</T></p></div><ArrowUpRight className="size-4 shrink-0 text-ink-muted rtl:-scale-x-100" aria-hidden="true" />
          </Link>
      </Panel>
    </div>
  );
}
