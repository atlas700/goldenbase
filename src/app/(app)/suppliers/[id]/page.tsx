import { getGT } from "gt-next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { T } from "gt-next";
import { BackLink, PageHeader, Panel, StatusBadge } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import { getSupplier, getSuppliersWorkspace } from "@/db/suppliers";
import { SupplierForm } from "../_components/supplier-form";
import { SupplierType } from "../_components/supplier-type";

export async function generateMetadata(): Promise<Metadata> {
  const gt = await getGT();
  return { title: gt("Supplier details") };
}

export default async function SupplierPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [supplier, { canManage, canReadBalances }] = await Promise.all([getSupplier(id), getSuppliersWorkspace()]);
  return <div className="max-w-3xl space-y-6">
    <div className="space-y-3">
      <BackLink href="/suppliers"><T>Suppliers</T></BackLink>
      <PageHeader title={<bdi dir="auto" className="wrap-anywhere">{supplier.name}</bdi>}
        action={canReadBalances && <Button asChild variant="outline"><Link href={`/suppliers/${supplier.id}/statement`}><T>Balances and statement</T></Link></Button>} />
    </div>
    <Panel className="p-0 sm:p-0" aria-labelledby="supplier-details">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <h2 id="supplier-details" className="text-sm font-semibold"><T>Supplier details</T></h2>
        <StatusBadge active={supplier.isActive} />
      </div>
      <dl className="divide-y divide-border text-sm wrap-anywhere [&>div]:grid [&>div]:gap-1 [&>div]:px-4 [&>div]:py-3 sm:[&>div]:grid-cols-[9rem_minmax(0,1fr)]">
        <div><dt className="text-ink-muted"><T>Phone</T></dt><dd><bdi dir="auto">{supplier.phone ?? <T>Not specified</T>}</bdi></dd></div>
        <div><dt className="text-ink-muted"><T>Location</T></dt><dd><bdi dir="auto">{supplier.location ?? <T>Not specified</T>}</bdi></dd></div>
        <div><dt className="text-ink-muted"><T>Supplier type</T></dt><dd><SupplierType type={supplier.type} /></dd></div>
        <div><dt className="text-ink-muted"><T>Payment terms</T></dt><dd className="whitespace-pre-wrap"><bdi dir="auto">{supplier.paymentTerms ?? <T>Not specified</T>}</bdi></dd></div>
        <div><dt className="text-ink-muted"><T>Notes</T></dt><dd className="whitespace-pre-wrap"><bdi dir="auto">{supplier.notes ?? <T>Not specified</T>}</bdi></dd></div>
      </dl>
    </Panel>
    {!supplier.isActive && <p className="border-s-2 border-border ps-3 text-sm leading-6 text-ink-muted"><T>This supplier is inactive. Its record is retained and cannot be edited.</T></p>}
    {canManage && supplier.isActive && <Panel aria-labelledby="edit-supplier" className="space-y-4">
      <div><h2 id="edit-supplier" className="text-base font-semibold"><T>Edit supplier</T></h2>
        <p className="mt-1 text-sm leading-6 text-ink-muted"><T>Keep contact details and agreements current. Deactivation keeps the supplier record.</T></p></div>
      <SupplierForm key={JSON.stringify(supplier)} supplier={supplier} />
    </Panel>}
  </div>;
}
