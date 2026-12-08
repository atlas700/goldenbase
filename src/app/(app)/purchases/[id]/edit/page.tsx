import { getGT } from "gt-next/server";
import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { T } from "gt-next";
import { BackLink, PageHeader, Panel } from "@/components/workspace";
import { requirePermission } from "@/db/authorization";
import { getPurchase, getPurchasesWorkspace } from "@/db/purchases";
import { PurchaseForm } from "../../_components/purchase-form";

export async function generateMetadata(): Promise<Metadata> {
  const gt = await getGT();
  return { title: gt("Edit purchase draft") };
}
export default async function EditPurchasePage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("purchases.manage");
  const { id } = await params;
  const purchase = await getPurchase(id);
  if (purchase.status !== "draft") redirect(`/purchases/${purchase.id}`);
  const workspace = await getPurchasesWorkspace();
  const available = workspace.warehouse?.id === purchase.warehouseId && workspace.suppliers.some((item) => item.id === purchase.supplierId)
    && purchase.items.every((item) => workspace.products.some((product) => product.id === item.productId)
      && [item.quantityUnitId, item.priceUnitId].every((unitId) => workspace.units.some((unit) => unit.id === unitId)));
  return <div className="space-y-6">
    <BackLink href={`/purchases/${purchase.id}`}><T>Purchase details</T></BackLink>
    <PageHeader title={<T>Edit purchase draft</T>} description={<T>Saved measure weights stay with unchanged selections. New selections use current catalogue weights.</T>} />
    {!available && <p role="status" className="text-sm leading-6 text-ink-muted"><T>Some saved selections are inactive or unavailable. Replace them or ask an owner or admin to reactivate them before saving.</T></p>}
    <Panel><PurchaseForm key={`${purchase.organizationId}:${purchase.id}:${purchase.revision}`} workspace={workspace} purchase={purchase} requestId={randomUUID()} /></Panel>
  </div>;
}
