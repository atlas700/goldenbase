import { getGT } from "gt-next/server";
import type { Metadata } from "next";
import Link from "next/link";
import { T } from "gt-next";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableRowHead } from "@/components/ui/table";
import { PageHeader, Panel, StatusBadge } from "@/components/workspace";
import { getSuppliersWorkspace } from "@/db/suppliers";
import { SupplierForm } from "./_components/supplier-form";
import { SupplierType } from "./_components/supplier-type";

export async function generateMetadata(): Promise<Metadata> {
  const gt = await getGT();
  return { title: gt("Suppliers") };
}

export default async function SuppliersPage() {
  const { suppliers, canManage } = await getSuppliersWorkspace();
  return <div className="space-y-6">
    <PageHeader title={<T>Suppliers</T>} description={<T>The people and businesses you buy from.</T>}
      action={canManage && <Button asChild><a href="#add-supplier"><Plus aria-hidden="true" /><T>Add supplier</T></a></Button>} />
    {!canManage && <p className="border-s-2 border-border ps-3 text-sm leading-6 text-ink-muted"><T>Only owners, admins, and managers can change suppliers.</T></p>}
    <Panel aria-labelledby="supplier-directory" className="p-0 sm:p-0">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <h2 id="supplier-directory" className="text-sm font-semibold"><T>Supplier directory</T></h2>
        <Badge className="tabular-nums">{suppliers.length}</Badge>
      </div>
      {suppliers.length === 0 ? <div className="space-y-1 px-4 py-8">
        <p className="text-sm font-medium"><T>No suppliers yet.</T></p>
        <p className="max-w-md text-sm leading-6 text-ink-muted"><T>Add your first supplier with a name. You can fill in contact details and payment terms whenever you have them.</T></p>
        {canManage && <a href="#add-supplier" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary hover:underline"><Plus className="size-4" aria-hidden="true" /><T>Add supplier</T></a>}
      </div> : <Table aria-labelledby="supplier-directory">
        <TableHeader><tr role="row">
          <TableHead className="w-2/5"><T>Supplier & location</T></TableHead><TableHead><T>Phone</T></TableHead>
          <TableHead><T>Type</T></TableHead><TableHead className="w-28"><T>Status</T></TableHead>
        </tr></TableHeader>
        <TableBody>{suppliers.map((supplier) => (
          <TableRow key={supplier.id}>
            <TableRowHead>
              <Link href={`/suppliers/${supplier.id}`} className="inline-flex min-h-11 max-w-full items-center hover:text-primary hover:underline"><bdi dir="auto">{supplier.name}</bdi></Link>
              <p className="text-xs font-normal text-ink-muted"><span className="sr-only"><T>Location:</T> </span><bdi dir="auto">{supplier.location ?? <T>Not specified</T>}</bdi></p>
            </TableRowHead>
            <TableCell mobileLabel={<T>Phone</T>}><bdi dir="auto">{supplier.phone ?? <T>Not specified</T>}</bdi></TableCell>
            <TableCell mobileLabel={<T>Type</T>}><SupplierType type={supplier.type} /></TableCell>
            <TableCell className="col-span-2"><StatusBadge active={supplier.isActive} /></TableCell>
          </TableRow>
        ))}</TableBody>
      </Table>}
    </Panel>
    {canManage && <Panel aria-labelledby="add-supplier" className="max-w-3xl space-y-4">
      <div><h2 id="add-supplier" tabIndex={-1} className="text-base font-semibold"><T>Add supplier</T></h2>
        <p className="mt-1 text-sm leading-6 text-ink-muted"><T>Start with a name your team will recognize. All other details are optional.</T></p></div>
      <SupplierForm />
    </Panel>}
  </div>;
}
