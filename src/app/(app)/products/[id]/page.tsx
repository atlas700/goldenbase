import type { Metadata } from "next";
import Link from "next/link";
import { T } from "gt-next";
import { getCatalogWorkspace, getProduct } from "@/db/catalog";
import { ProductForm } from "../_components/product-form";
import { ArrowLeft } from "lucide-react";
import { PageHeader, Panel, StatusBadge } from "@/components/workspace";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Product details" };

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [workspace, product] = await Promise.all([getCatalogWorkspace(), getProduct(id)]);
  return <div className="max-w-3xl space-y-6">
    <div className="space-y-3">
      <Button asChild variant="ghost" className="-ms-2 px-2">
        <Link href="/products"><ArrowLeft className="rtl:-scale-x-100" aria-hidden="true" /><T>Products</T></Link>
      </Button>
      <PageHeader title={<bdi className="wrap-anywhere" dir="auto">{product.name}</bdi>} action={<StatusBadge active={product.isActive} />} />
    </div>
    <Panel className="p-0 sm:p-0">
      <dl className="divide-y divide-border text-sm wrap-anywhere [&>div]:grid [&>div]:gap-1 [&>div]:px-4 [&>div]:py-3 sm:[&>div]:grid-cols-[9rem_minmax(0,1fr)]">
        <div><dt className="text-ink-muted"><T>Code / SKU</T></dt><dd><bdi dir="auto">{product.sku ?? <T>No code</T>}</bdi></dd></div>
        <div><dt className="text-ink-muted"><T>Weight unit</T></dt><dd><bdi dir="auto">{product.unitName}</bdi></dd></div>
        <div><dt className="text-ink-muted"><T>Category</T></dt><dd><bdi dir="auto">{product.categoryName ?? <T>No category</T>}</bdi></dd></div>
      </dl>
    </Panel>
    {!product.isActive && <p className="border-s-2 border-border ps-3 text-sm leading-6 text-ink-muted"><T>This product is inactive. Its record is retained and cannot be edited.</T></p>}
    {workspace.canManage && product.isActive && <Panel aria-labelledby="edit-product" className="space-y-4">
      <div><h2 id="edit-product" className="text-base font-semibold"><T>Edit product</T></h2>
      <p className="mt-1 text-sm leading-6 text-ink-muted"><T>Choose active weight units and categories when saving changes. Deactivation keeps the product record.</T></p></div>
      <ProductForm key={`${product.name}-${product.sku}-${product.unitId}-${product.categoryId}`} product={product} units={workspace.units} categories={workspace.categories} />
    </Panel>}
  </div>;
}
