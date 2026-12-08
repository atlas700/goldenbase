import { getGT } from "gt-next/server";
import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { T } from "gt-next";
import { BackLink, PageHeader, Panel } from "@/components/workspace";
import { getPurchase } from "@/db/purchases";
import { getReceiptUnits } from "@/db/receipts";
import { ReceiptForm } from "../../_components/receipt-form";

export async function generateMetadata(): Promise<Metadata> {
  const gt = await getGT();
  return { title: gt("Accept delivery") };
}
export default async function ReceivePurchasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const purchase = await getPurchase(id);
  if (!purchase.canAccept || !["ordered", "partially_received"].includes(purchase.status)) redirect(`/purchases/${purchase.id}`);
  const units = await getReceiptUnits();
  return <div className="space-y-6">
    <BackLink href={`/purchases/${purchase.id}`}><T>Back to purchase</T></BackLink>
    <PageHeader title={<T>Accept delivery</T>} description={<bdi dir="auto">{purchase.supplierName} · {purchase.warehouseName}</bdi>} />
    <Panel><ReceiptForm key={`${purchase.organizationId}:${purchase.id}:${purchase.revision}`} purchase={purchase} units={units} requestId={randomUUID()} /></Panel>
  </div>;
}
