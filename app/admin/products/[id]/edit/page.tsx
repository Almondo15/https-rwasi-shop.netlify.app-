import { notFound } from "next/navigation";
import { queryOne } from "@/lib/db";
import type { Product } from "@/lib/types";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = { title: "Edit product · Admin" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = Number.parseInt(id, 10);
  if (!Number.isFinite(productId)) notFound();

  const product = await queryOne<Product>(
    `SELECT * FROM products WHERE id = $1`,
    [productId]
  );
  if (!product) notFound();

  return (
    <div>
      <h1 className="text-2xl font-black tracking-tight text-slate-900">
        Edit product
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Updating “{product.name}”.
      </p>
      <div className="mt-6">
        <ProductForm product={product} />
      </div>
    </div>
  );
}
