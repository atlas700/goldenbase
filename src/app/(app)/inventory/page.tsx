import { getGT } from "gt-next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { T } from "gt-next";
import { ExactNumber, trimDecimal } from "@/components/exact-number";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHead } from "@/components/ui/table";
import { PageHeader, Panel } from "@/components/workspace";
import { getInventoryWorkspace } from "@/db/inventory";

export async function generateMetadata(): Promise<Metadata> {
  const gt = await getGT();
  return { title: gt("Inventory") };
}

function historyLink(productId?: string, after?: string) {
  const query = new URLSearchParams();
  if (productId) query.set("productId", productId);
  if (after) query.set("after", after);
  return `/inventory${query.size ? `?${query}` : ""}#stock-history`;
}

export default async function InventoryPage({ searchParams }: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
} = {}) {
  const query = await searchParams;
  const { balances, movements, product, after, nextCursor, canReadPurchases, canCorrect } = await getInventoryWorkspace({ productId: query?.productId, after: query?.after });
  return <div className="space-y-7">
    <PageHeader title={<T>Inventory</T>} description={<T>Recorded stock from accepted deliveries and owner-approved adjustments, in kilograms.</T>}
      action={<div className="flex flex-wrap gap-3">{canReadPurchases && <Button asChild variant="outline"><Link href="/purchases"><T>Open purchases</T></Link></Button>}
        {canCorrect && <Button asChild><Link href="/inventory/adjust"><T>Record stock adjustment</T></Link></Button>}</div>} />
    <p className="max-w-3xl text-sm leading-6 text-ink-muted"><T>Outgoing stock is not yet recorded. Reconcile these figures with a physical count.</T></p>
    {product && <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <p className="min-w-0 break-words font-medium"><T>Product:</T> <bdi dir="auto">{product.name}</bdi></p>
      <Button asChild variant="outline"><Link href="/inventory"><T>All products</T></Link></Button>
    </div>}
    <div className="grid items-start gap-6">
      <Panel className="min-w-0 overflow-hidden p-0 shadow-none sm:p-0" aria-labelledby="recorded-stock">
        <div className="border-b border-border/70 px-5 py-5 sm:px-6"><h2 id="recorded-stock" className="font-semibold"><T>Recorded stock</T></h2>
          <p className="mt-1 text-sm leading-6 text-ink-muted"><T>Choose a product to view its history.</T></p></div>
        {balances.length === 0 ? <div className="space-y-2 px-5 py-7 sm:px-6"><p className="font-medium"><T>No recorded stock yet.</T></p>
          <p className="text-sm leading-6 text-ink-muted"><T>Stock appears when a delivery is accepted or an owner records opening stock.</T></p>
          <Button asChild variant="outline" className="mt-3"><Link href={canReadPurchases ? "/purchases" : "/products"}>{canReadPurchases ? <T>Open purchases</T> : <T>Open products</T>}</Link></Button>
        </div> : <Table aria-labelledby="recorded-stock">
          <TableHeader><tr role="row">
            <TableHead className="w-2/5"><T>Product</T></TableHead><TableHead><T>Warehouse</T></TableHead>
            <TableHead className="text-end"><T>Recorded weight</T></TableHead>
          </tr></TableHeader>
          <TableBody>{balances.map((balance) => (
            <TableRow key={`${balance.productId}:${balance.warehouseId}`}>
              <TableRowHead>
                <Link href={historyLink(balance.productId)} className="inline-flex min-h-11 max-w-full items-center hover:text-primary hover:underline"><bdi dir="auto">{balance.productName}</bdi></Link>
                {!balance.productActive && <p className="text-xs text-ink-muted"><T>Inactive product</T></p>}
              </TableRowHead>
              <TableCell mobileLabel={<T>Warehouse</T>}>
                <bdi dir="auto">{balance.warehouseName}</bdi>
                {!balance.warehouseActive && <p className="text-xs text-ink-muted"><T>Inactive warehouse</T></p>}
              </TableCell>
              <TableCell mobileLabel={<T>Recorded weight</T>} className="font-medium md:text-end"><ExactNumber value={balance.quantityKg} /> <span className="font-normal text-ink-muted">kg</span></TableCell>
            </TableRow>
          ))}</TableBody>
        </Table>}
      </Panel>
      <Panel id="stock-history" className="min-w-0 scroll-mt-24 overflow-hidden p-0 shadow-none sm:p-0" aria-labelledby="stock-history-title">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-5 py-5 sm:px-6"><div><h2 id="stock-history-title" className="font-semibold"><T>Stock history</T></h2>
          <p className="mt-1 text-sm leading-6 text-ink-muted"><T>Newest first. Times are shown in UTC.</T></p></div>
          <Badge className="tabular-nums"><T>Shown:</T> {movements.length}</Badge></div>
        {movements.length === 0 ? <p className="px-5 py-7 text-sm leading-6 text-ink-muted sm:px-6">{after ? <T>No older movements.</T> : <T>No stock movements yet.</T>}</p>
          : <ol className="divide-y divide-border/60">{movements.map((movement) => <li key={movement.id} id={`movement-${movement.id}`} className="min-w-0 scroll-mt-24 space-y-2 px-5 py-5 sm:px-6">
            <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,auto)]"><div className="min-w-0 [overflow-wrap:anywhere]"><p className="font-medium"><bdi dir="auto">{movement.productName}</bdi></p>
              <p className="mt-1 text-sm leading-6 text-ink-muted"><bdi dir="auto">{movement.warehouseName}</bdi></p></div>
              <p className="min-w-0 text-end font-medium sm:max-w-40"><ExactNumber value={movement.quantityKg.startsWith("-") ? movement.quantityKg : `+${movement.quantityKg}`} /> <span className="text-sm font-normal text-ink-muted">kg</span></p></div>
            {movement.kind === "receipt" && movement.quantity !== null && movement.quantityMeasureKg !== null && <p className="text-sm leading-6 text-ink-muted"><T>Received:</T> <ExactNumber value={trimDecimal(movement.quantity)} /> <bdi dir="auto">{movement.quantityUnitName}</bdi> · <ExactNumber value={movement.quantityMeasureKg} /> <T>kg each</T></p>}
            {movement.kind === "adjustment" && <div className="space-y-1 text-sm leading-6 [overflow-wrap:anywhere]">
              <p className="font-medium">{movement.reasonCode === "loss" ? <T>Loss</T> : movement.reasonCode === "spoilage" ? <T>Spoilage</T> : movement.reasonCode === "opening_stock" ? <T>Opening stock</T> : <T>Count correction</T>}</p>
              <p><bdi dir="auto">{movement.reason}</bdi></p>
              {movement.reference && <p><T>Reference:</T> <bdi dir="auto">{movement.reference}</bdi></p>}
              <p className="text-ink-muted"><T>Approved and recorded by:</T> <bdi dir="auto">{movement.performedByUserId}</bdi></p>
              <p className="text-xs text-ink-muted"><T>Adjustment reference:</T> <bdi dir="ltr">{movement.id}</bdi></p>
            </div>}
            <p className="text-xs leading-5 text-ink-muted"><time dateTime={movement.createdAt.toISOString()}><bdi dir="ltr">{movement.createdAt.toISOString().replace("T", " ").slice(0, 19)} UTC</bdi></time></p>
            {movement.kind === "receipt" && <div className="min-w-0 text-sm"><p className="text-xs leading-5 text-ink-muted"><T>Receipt reference</T></p>
              {movement.purchaseId ? <Link href={`/purchases/${movement.purchaseId}`} className="inline-flex min-h-11 max-w-full items-center text-primary hover:underline"><bdi dir="ltr" className="[overflow-wrap:anywhere]">{movement.receiptId}</bdi></Link>
                : <p className="mt-1 [overflow-wrap:anywhere]"><bdi dir="ltr">{movement.receiptId}</bdi></p>}</div>}
          </li>)}</ol>}
        {(after || nextCursor) && <nav aria-labelledby="stock-history-title" className="flex flex-wrap gap-3 border-t border-border/70 px-5 py-4 sm:px-6">
          {after && <Button asChild variant="outline"><Link href={historyLink(product?.id)}><T>Latest movements</T></Link></Button>}
          {nextCursor && <Button asChild variant="outline"><Link href={historyLink(product?.id, nextCursor)}><T>Older movements</T></Link></Button>}
        </nav>}
      </Panel>
    </div>
  </div>;
}
