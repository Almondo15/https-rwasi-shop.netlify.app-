import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/types";
import { formatMoney } from "@/lib/format";
import { AddToCartButton } from "./AddToCartButton";

export function ProductCard({ product }: { product: Product }) {
  const soldOut = product.stock <= 0;

  return (
    <div className="group card flex flex-col overflow-hidden">
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-square overflow-hidden bg-slate-100"
      >
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl text-slate-300">
            🛍️
          </div>
        )}
        {soldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white">
            Sold out
          </span>
        )}
        {!soldOut && product.stock <= 10 && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500/90 px-3 py-1 text-xs font-semibold text-white">
            Only {product.stock} left
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="text-xs font-medium uppercase tracking-wide text-brand-600">
          {product.category}
        </div>
        <Link
          href={`/products/${product.id}`}
          className="mt-1 font-semibold text-slate-900 hover:text-brand-800"
        >
          {product.name}
        </Link>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-lg font-bold text-slate-900">
            {formatMoney(product.price_cents)}
          </span>
          {!soldOut && (
            <AddToCartButton
              product={{
                id: product.id,
                name: product.name,
                priceCents: product.price_cents,
                imageUrl: product.image_url,
                stock: product.stock,
              }}
              compact
            />
          )}
        </div>
      </div>
    </div>
  );
}
