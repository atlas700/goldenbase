import { getGT } from "gt-next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { T } from "gt-next";
import { BackLink, PageHeader, Panel } from "@/components/workspace";
import { Button } from "@/components/ui/button";
import { getPurchase } from "@/db/purchases";
import { PurchaseNumber, trimPurchaseQuantity } from "../_components/purchase-number";
import { PurchaseStatus } from "../_components/purchase-status";
import { PurchaseLifecycle } from "../_components/purchase-lifecycle";
import { ReceiptHistory } from "../_components/receipt-history";

export async function generateMetadata(): Promise<Metadata> {
  const gt = await getGT();
  return { title: gt("Purchase details") };
}
export default async function PurchasePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const purchase = await getPurchase(id);
  return <div className="space-y-6">
    <div className="space-y-3">
      <BackLink href="/purchases"><T>Purchases</T></BackLink>
      <PageHeader title={<bdi dir="auto" className="wrap-anywhere">{purchase.supplierName}</bdi>}
        description={<T>Supplier agreement</T>} action={<>
          {purchase.canManage && purchase.status === "draft" && <Button variant="outline" asChild><Link href={`/purchases/${purchase.id}/edit`}><T>Edit purchase draft</T></Link></Button>}
          {purchase.canAccept && (purchase.status === "ordered" || purchase.status === "partially_received") && <Button asChild><Link href={`/purchases/${purchase.id}/receive`}><T>Accept delivery</T></Link></Button>}
        </>} />
    </div>
    <Panel className="space-y-4">
      <PurchaseStatus status={purchase.status} />
      <dl className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="min-w-0"><dt className="text-sm text-ink-muted"><T>Warehouse</T></dt><dd className="mt-2 break-words font-medium"><bdi dir="auto">{purchase.warehouseName}</bdi></dd></div>
        <div><dt className="text-sm text-ink-muted"><T>Created (UTC)</T></dt><dd className="mt-2 text-sm"><time dateTime={purchase.createdAt.toISOString()}>{purchase.createdAt.toISOString().slice(0, 16).replace("T", " ")}</time></dd></div>
        <div className="min-w-0"><dt className="text-sm text-ink-muted"><T>Agreed total</T></dt><dd className="mt-2 text-2xl font-semibold"><PurchaseNumber value={purchase.total} currency={purchase.currency} /></dd></div>
        {purchase.orderedAt && <div><dt className="text-sm text-ink-muted"><T>Ordered (UTC)</T></dt><dd className="mt-2 text-sm"><time dateTime={purchase.orderedAt.toISOString()}>{purchase.orderedAt.toISOString().slice(0, 16).replace("T", " ")}</time></dd></div>}
        {purchase.cancelledAt && <div><dt className="text-sm text-ink-muted"><T>Cancelled (UTC)</T></dt><dd className="mt-2 text-sm"><time dateTime={purchase.cancelledAt.toISOString()}>{purchase.cancelledAt.toISOString().slice(0, 16).replace("T", " ")}</time></dd></div>}
        {purchase.cancellationReason && <div className="min-w-0 sm:col-span-2"><dt className="text-sm text-ink-muted"><T>Owner-approved cancellation</T></dt><dd className="mt-2 break-words text-sm"><bdi dir="auto">{purchase.cancellationReason}</bdi></dd></div>}
      </dl>
    </Panel>
    <Panel className="p-0 sm:p-0" aria-labelledby="purchase-lines">
      <h2 id="purchase-lines" className="border-b border-border px-4 py-3 text-sm font-semibold"><T>Purchase lines</T></h2>
      <ol className="divide-y divide-border">{purchase.items.map((item) => <li key={item.id} className="space-y-4 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="break-words font-semibold"><bdi dir="auto">{item.productName}</bdi></h3>
          {item.productSku && <p className="mt-1 break-words text-sm text-ink-muted"><bdi dir="auto">{item.productSku}</bdi></p>}</div>
          <p className="max-w-full font-semibold"><PurchaseNumber value={item.lineTotal} currency={purchase.currency} /></p></div>
        <dl className="grid min-w-0 gap-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div className="min-w-0"><dt className="text-ink-muted"><T>Agreed quantity</T></dt><dd className="mt-2 break-words"><PurchaseNumber value={trimPurchaseQuantity(item.quantity)} /> <bdi dir="auto">{item.quantityUnitName}</bdi></dd>
            <dd className="mt-1 text-ink-muted"><PurchaseNumber value={item.quantityMeasureKg} /> <T>kg per measure</T></dd></div>
          <div className="min-w-0"><dt className="text-ink-muted"><T>Total weight</T></dt><dd className="mt-2"><PurchaseNumber value={item.quantityKg} /> <T>kg</T></dd></div>
          <div className="min-w-0"><dt className="text-ink-muted"><T>Agreed unit price</T></dt><dd className="mt-2 break-words"><PurchaseNumber value={item.unitPrice} currency={purchase.currency} /> / <bdi dir="auto">{item.priceUnitName}</bdi></dd>
            <dd className="mt-1 text-ink-muted"><PurchaseNumber value={item.priceMeasureKg} /> <T>kg per price measure</T></dd></div>
          <div><dt className="text-ink-muted"><T>Accepted weight</T></dt><dd className="mt-2"><PurchaseNumber value={item.receivedQuantityKg} /> <T>kg</T></dd></div>
          <div><dt className="text-ink-muted"><T>Recognized supplier debt</T></dt><dd className="mt-2"><PurchaseNumber value={item.recognizedValue} currency={purchase.currency} /></dd></div>
        </dl>
      </li>)}</ol>
    </Panel>
    <ReceiptHistory purchase={purchase} />
    {(purchase.status === "draft" || purchase.status === "ordered") && (purchase.canManage || purchase.canCancel) && <Panel><PurchaseLifecycle key={`${purchase.organizationId}:${purchase.id}:${purchase.revision}`} purchase={purchase} requestId={randomUUID()} /></Panel>}
    <p className="text-sm leading-6 text-ink-muted">{purchase.status === "cancelled" ? <T>This purchase is cancelled and stays in history.</T> : <T>Stock and supplier debt change when a delivery is accepted.</T>}</p>
  </div>;
}
import { randomUUID } from "node:crypto";
