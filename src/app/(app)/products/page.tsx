import type { Metadata } from "next";
import Link from "next/link";
import { T } from "gt-next";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableCell, TableHead } from "@/components/ui/table";
import { PageHeader, Panel, StatusBadge } from "@/components/workspace";
import { getCatalogWorkspace, getProducts } from "@/db/catalog";
import { ProductForm } from "./_components/product-form";

export const metadata: Metadata = { title: "Products" };

export default async function ProductsPage() {
  const [workspace, products] = await Promise.all([getCatalogWorkspace(), getProducts()]);
  const canAdd = workspace.canManage && workspace.units.some((unit) => unit.isActive);

  return <div className="space-y-6">
    <PageHeader title={<T>Products</T>}
      action={<>
        <Button asChild variant="outline"><Link href="/settings/catalog"><T>Units & categories</T></Link></Button>
        {canAdd && <Button asChild><a href="#add-product"><Plus aria-hidden="true" /><T>Add product</T></a></Button>}
      </>} />
    {!workspace.canManage && <p className="border-s-2 border-border ps-3 text-sm leading-6 text-ink-muted"><T>Only owners, admins, and managers can change products.</T></p>}
    <Panel aria-labelledby="product-list" className="p-0 sm:p-0">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <h2 id="product-list" className="text-sm font-semibold"><T>Product catalogue</T></h2>
        <Badge className="tabular-nums">{products.length}</Badge>
      </div>
      {products.length === 0 ? <div className="space-y-1 px-4 py-8">
        <p className="text-sm font-medium"><T>No products yet.</T></p>
        <p className="text-sm text-ink-muted"><T>Your products will appear here. Start with a name and a weight unit.</T></p>
      </div> : <Table aria-labelledby="product-list" className="block md:table md:table-fixed">
        <thead role="rowgroup" className="sr-only md:not-sr-only md:table-header-group">
          <tr role="row">
            <TableHead className="w-2/5"><T>Product</T></TableHead>
            <TableHead><T>Weight unit</T></TableHead>
            <TableHead><T>Category</T></TableHead>
            <TableHead className="w-28"><T>Status</T></TableHead>
          </tr>
        </thead>
        <tbody role="rowgroup" className="block divide-y divide-border md:table-row-group md:border-t md:border-border">
          {products.map((product) => (
            <tr key={product.id} role="row" className="grid grid-cols-2 items-start gap-x-4 gap-y-2 px-4 py-3 hover:bg-page focus-within:bg-page md:table-row">
              <th role="rowheader" scope="row" className="col-span-2 min-w-0 text-start font-medium md:px-4 md:py-2">
                <Link href={`/products/${product.id}`} className="inline-flex min-h-11 max-w-full items-center wrap-anywhere underline-offset-4 hover:text-primary hover:underline">
                  <bdi dir="auto">{product.name}</bdi>
                </Link>
                {product.sku && <p className="font-mono text-xs wrap-anywhere text-ink-muted" dir="auto">{product.sku}</p>}
              </th>
              <TableCell>
                <span aria-hidden="true" className="mb-0.5 block text-xs text-ink-muted md:hidden"><T>Weight unit</T></span>
                <bdi dir="auto">{product.unitName}</bdi>
              </TableCell>
              <TableCell>
                <span aria-hidden="true" className="mb-0.5 block text-xs text-ink-muted md:hidden"><T>Category</T></span>
                <bdi dir="auto">{product.categoryName ?? <T>No category</T>}</bdi>
              </TableCell>
              <TableCell className="col-span-2"><StatusBadge active={product.isActive} /></TableCell>
            </tr>
          ))}
        </tbody>
      </Table>}
    </Panel>
    {workspace.canManage && <Panel aria-labelledby="add-product" className="max-w-3xl space-y-4">
      <div>
        <h2 id="add-product" tabIndex={-1} className="text-base font-semibold"><T>Add product</T></h2>
        <p className="mt-1 text-sm leading-6 text-ink-muted"><T>Choose the weight unit used when entering goods. Stock is measured in kilograms.</T></p>
      </div>
      {canAdd ? <ProductForm units={workspace.units} categories={workspace.categories} />
        : <p className="border-s-2 border-border ps-3 text-sm leading-6"><T>Add an active weight unit before creating a product.</T> <Link href="/settings/catalog" className="inline-flex min-h-11 items-center font-medium text-primary underline"><T>Manage weight units and categories</T></Link></p>}
    </Panel>}
  </div>;
}
