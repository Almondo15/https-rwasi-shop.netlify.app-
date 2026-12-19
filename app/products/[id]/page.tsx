import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { query, queryOne } from "@/lib/db";
import type { Product } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { AddToCartButton } from "@/components/AddToCartButton";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const productId = Number.parseInt(id, 10);
  if (!Number.isFinite(productId)) notFound();

  const product = await queryOne<Product>(
    `SELECT * FROM products WHERE id = $1 AND active = true`,
    [productId]
  );
  if (!product) notFound();

  const related = await query<Product>(
    `SELECT * FROM products
      WHERE active = true AND category = $1 AND id <> $2
      ORDER BY featured DESC LIMIT 4`,
    [product.category, product.id]
  );

  const soldOut = product.stock <= 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-slate-500">
        <Link href="/products" className="hover:text-brand-700">
          Products
        </Link>{" "}
        / <span className="text-slate-700">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-slate-100">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-6xl text-slate-300">
              🛍️
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <div className="text-sm font-semibold uppercase tracking-wide text-brand-600">
            {product.category}
          </div>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            {product.name}
          </h1>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-3xl font-bold text-slate-900">
              {formatMoney(product.price_cents)}
            </span>
            {soldOut ? (
              <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                Sold out
              </span>
            ) : product.stock <= 10 ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                Only {product.stock} left
              </span>
            ) : (
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                In stock
              </span>
            )}
          </div>

          <p className="mt-6 leading-relaxed text-slate-600">
            {product.description}
          </p>

          <div className="mt-8">
            {soldOut ? (
              <button disabled className="btn-primary w-full sm:w-auto opacity-60">
                Out of stock
              </button>
            ) : (
              <AddToCartButton
                product={{
                  id: product.id,
                  name: product.name,
                  priceCents: product.price_cents,
                  imageUrl: product.image_url,
                  stock: product.stock,
                }}
              />
            )}
          </div>

          <ul className="mt-8 space-y-2 border-t border-slate-200 pt-6 text-sm text-slate-600">
            <li>✓ Free shipping on orders over $100</li>
            <li>✓ 30-day hassle-free returns</li>
            <li>✓ Ships within 1–2 business days</li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-black tracking-tight text-slate-900">
            More in {product.category}
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.id}`}
                className="card group p-4 transition hover:shadow-md"
              >
                <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-100">
                  {item.image_url && (
                    <Image
                      src={item.image_url}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 50vw, 25vw"
                      className="object-cover transition group-hover:scale-105"
                    />
                  )}
                </div>
                <div className="mt-3 font-semibold text-slate-900">
                  {item.name}
                </div>
                <div className="text-slate-600">
                  {formatMoney(item.price_cents)}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
