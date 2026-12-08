import { getGT } from "gt-next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { T } from "gt-next";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHead } from "@/components/ui/table";
import { PageHeader, Panel } from "@/components/workspace";
import { getPurchasesWorkspace } from "@/db/purchases";
import { PurchaseNumber } from "./_components/purchase-number";
import { PurchaseStatus } from "./_components/purchase-status";

export async function generateMetadata(): Promise<Metadata> {
  const gt = await getGT();
  return { title: gt("Purchases") };
}

export default async function PurchasesPage() {
  const { purchases, canManage } = await getPurchasesWorkspace();
  return <div className="space-y-6">
    <PageHeader title={<T>Purchases</T>} description={<T>Agreed goods, quantities, and prices for your suppliers.</T>}
      action={canManage && <Button asChild><Link href="/purchases/new"><Plus aria-hidden="true" /><T>Create purchase draft</T></Link></Button>} />
    {!canManage && <p className="border-s-2 border-border ps-3 text-sm leading-6 text-ink-muted"><T>Only owners, admins, and managers can create purchase drafts.</T></p>}
    <Panel className="p-0 sm:p-0" aria-labelledby="purchase-register">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <h2 id="purchase-register" className="text-sm font-semibold"><T>Purchase register</T></h2>
        <Badge className="tabular-nums">{purchases.length}</Badge>
      </div>
      {purchases.length === 0 ? <div className="space-y-1 px-4 py-8"><p className="text-sm font-medium"><T>No purchases yet.</T></p>
        <p className="max-w-lg text-sm leading-6 text-ink-muted"><T>Save the goods and prices agreed with a supplier. A draft leaves stock and supplier balances unchanged.</T></p>
      </div> : <Table aria-labelledby="purchase-register">
        <TableHeader><tr role="row">
          <TableHead className="w-2/5"><T>Supplier</T></TableHead>
          <TableHead><T>Created (UTC)</T></TableHead>
          <TableHead><T>Status</T></TableHead>
          <TableHead className="text-end"><T>Agreed total</T></TableHead>
        </tr></TableHeader>
        <TableBody>{purchases.map((purchase) => (
          <TableRow key={purchase.id}>
            <TableRowHead>
              <Link href={`/purchases/${purchase.id}`} className="inline-flex min-h-11 max-w-full items-center hover:text-primary hover:underline"><bdi dir="auto">{purchase.supplierName}</bdi></Link>
              <p className="text-xs font-normal text-ink-muted"><bdi dir="auto">{purchase.warehouseName}</bdi></p>
            </TableRowHead>
            <TableCell mobileLabel={<T>Created (UTC)</T>}><time dir="ltr" dateTime={purchase.createdAt.toISOString()}>{purchase.createdAt.toISOString().slice(0, 10)}</time></TableCell>
            <TableCell><PurchaseStatus status={purchase.status} /></TableCell>
            <TableCell mobileLabel={<T>Agreed total</T>} className="col-span-2 font-medium md:text-end"><PurchaseNumber value={purchase.total} currency={purchase.currency} /></TableCell>
          </TableRow>
        ))}</TableBody>
      </Table>}
    </Panel>
  </div>;
}
