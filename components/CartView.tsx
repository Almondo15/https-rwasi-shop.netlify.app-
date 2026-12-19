"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { formatMoney } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD_CENTS, SHIPPING_FLAT_CENTS } from "@/lib/shipping";

export function CartView() {
  const { entries, subtotalCents, setQuantity, remove, count } = useCart();

  const shippingCents =
    subtotalCents === 0 || subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
      ? 0
      : SHIPPING_FLAT_CENTS;
  const totalCents = subtotalCents + shippingCents;
  const amountToFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents
  );

  if (entries.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-14 text-center">
        <div className="text-4xl">🛒</div>
        <p className="mt-3 text-lg font-semibold text-slate-700">
          Your cart is empty
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Add a few things and they&apos;ll show up here.
        </p>
        <Link href="/products" className="btn-primary mt-6 inline-flex">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
      <ul className="space-y-4">
        {entries.map(({ product }) => (
          <li key={product.id} className="card flex gap-4 p-4">
            <Link
              href={`/products/${product.id}`}
              className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100"
            >
              {product.imageUrl ? (
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-2xl text-slate-300">
                  🛍️
                </div>
              )}
            </Link>

            <div className="flex flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    href={`/products/${product.id}`}
                    className="font-semibold text-slate-900 hover:text-brand-800"
                  >
                    {product.name}
                  </Link>
                  <div className="mt-0.5 text-sm text-slate-500">
                    {formatMoney(product.priceCents)} each
                  </div>
                </div>
                <button
                  onClick={() => remove(product.id)}
                  className="text-sm font-medium text-slate-400 hover:text-red-600"
                >
                  Remove
                </button>
              </div>

              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex items-center rounded-full border border-slate-300">
                  <button
                    onClick={() => setQuantity(product.id, product.quantity - 1)}
                    className="px-3 py-1.5 text-slate-600 hover:text-slate-900"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold">
                    {product.quantity}
                  </span>
                  <button
                    onClick={() =>
                      setQuantity(
                        product.id,
                        Math.min(product.quantity + 1, product.stock, 99)
                      )
                    }
                    disabled={product.quantity >= product.stock}
                    className="px-3 py-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <div className="font-bold text-slate-900">
                  {formatMoney(product.priceCents * product.quantity)}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="card h-fit p-5">
        <h2 className="text-lg font-bold text-slate-900">Order summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-600">
              Subtotal ({count} item{count === 1 ? "" : "s"})
            </dt>
            <dd className="font-semibold">{formatMoney(subtotalCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-600">Shipping</dt>
            <dd className="font-semibold">
              {shippingCents === 0 ? "Free" : formatMoney(shippingCents)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
            <dt className="font-bold text-slate-900">Total</dt>
            <dd className="font-bold text-slate-900">
              {formatMoney(totalCents)}
            </dd>
          </div>
        </dl>

        {amountToFreeShipping > 0 && (
          <p className="mt-3 rounded-lg bg-brand-50 p-3 text-xs text-brand-800">
            Add <strong>{formatMoney(amountToFreeShipping)}</strong> more for
            free shipping.
          </p>
        )}

        <Link
          href="/checkout"
          className="btn-primary mt-5 w-full"
        >
          Checkout →
        </Link>
        <p className="mt-3 text-center text-xs text-slate-400">
          Secure checkout · 30-day returns
        </p>
      </aside>
    </div>
  );
}
