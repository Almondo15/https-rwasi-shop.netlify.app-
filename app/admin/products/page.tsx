import Link from "next/link";
import Image from "next/image";
import { query } from "@/lib/db";
import { formatMoney } from "@/lib/format";
import type { Product } from "@/lib/types";
import { DeleteProductButton } from "@/components/admin/DeleteProductButton";

export const metadata = { title: "Products · Admin" };

export default async function AdminProductsPage() {
  const products = await query<Product>(
    `SELECT * FROM products ORDER BY created_at DESC, id DESC`
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Products
          </h1>
          <p className="text-sm text-slate-600">
            {products.length} product{products.length === 1 ? "" : "s"} in the
            catalog
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          + New product
        </Link>
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product.id} className="bg-white hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        {product.image_url ? (
                          <Image
                            src={product.image_url}
                            alt=""
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-slate-300">
                            🛍️
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-slate-900">
                          {product.name}
                        </div>
                        <div className="truncate text-xs text-slate-400">
                          /{product.slug}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{product.category}</td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900">
                    {formatMoney(product.price_cents)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        product.stock === 0
                          ? "bg-red-100 text-red-700"
                          : product.stock <= 10
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                        product.active
                          ? "bg-slate-100 text-slate-700"
                          : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {product.active ? "Live" : "Hidden"}
                      {product.featured ? " · Featured" : ""}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-slate-200 hover:bg-brand-50"
                      >
                        Edit
                      </Link>
                      <DeleteProductButton
                        productId={product.id}
                        productName={product.name}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {products.length === 0 && (
          <div className="p-10 text-center text-sm text-slate-500">
            No products yet.{" "}
            <Link
              href="/admin/products/new"
              className="font-semibold text-brand-700"
            >
              Create the first one →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
