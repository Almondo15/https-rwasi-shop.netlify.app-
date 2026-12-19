"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "./CartProvider";
import { formatMoney } from "@/lib/format";
import { FREE_SHIPPING_THRESHOLD_CENTS, SHIPPING_FLAT_CENTS } from "@/lib/shipping";

export function CheckoutForm() {
  const router = useRouter();
  const { entries, subtotalCents, clear } = useCart();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const shippingCents =
    subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_FLAT_CENTS;
  const totalCents = subtotalCents + shippingCents;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const form = new FormData(event.currentTarget);
    const shipping = {
      recipientName: form.get("recipientName"),
      addressLine1: form.get("addressLine1"),
      addressLine2: form.get("addressLine2") || undefined,
      city: form.get("city"),
      postalCode: form.get("postalCode"),
      country: form.get("country"),
    };

    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: entries.map((e) => ({
            productId: e.product.id,
            quantity: e.product.quantity,
          })),
          shipping,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }
      clear();
      router.push(`/orders/${data.orderId}`);
      router.refresh();
    } catch {
      setError("Network error — please try again");
    } finally {
      setBusy(false);
    }
  }

  if (entries.length === 0 && !busy) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-14 text-center">
        <p className="text-lg font-semibold text-slate-700">
          Your cart is empty
        </p>
        <Link href="/products" className="btn-primary mt-5 inline-flex">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
      <form onSubmit={handleSubmit} className="card p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Shipping address
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="recipientName">
              Full name
            </label>
            <input
              id="recipientName"
              name="recipientName"
              required
              maxLength={120}
              className="input"
              placeholder="Jane Doe"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="addressLine1">
              Address
            </label>
            <input
              id="addressLine1"
              name="addressLine1"
              required
              maxLength={200}
              className="input"
              placeholder="123 Main Street"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="addressLine2">
              Apartment, suite, etc. <span className="text-slate-400">(optional)</span>
            </label>
            <input
              id="addressLine2"
              name="addressLine2"
              maxLength={200}
              className="input"
              placeholder="Apt 4B"
            />
          </div>
          <div>
            <label className="label" htmlFor="city">
              City
            </label>
            <input
              id="city"
              name="city"
              required
              maxLength={100}
              className="input"
              placeholder="Benghazi"
            />
          </div>
          <div>
            <label className="label" htmlFor="postalCode">
              Postal code
            </label>
            <input
              id="postalCode"
              name="postalCode"
              required
              maxLength={20}
              className="input"
              placeholder="00000"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="country">
              Country
            </label>
            <input
              id="country"
              name="country"
              required
              maxLength={80}
              defaultValue="Libya"
              className="input"
            />
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || entries.length === 0}
          className="btn-primary mt-6 w-full"
        >
          {busy ? "Placing order…" : `Place order · ${formatMoney(totalCents)}`}
        </button>
      </form>

      <aside className="card h-fit p-5">
        <h2 className="text-lg font-bold text-slate-900">Your items</h2>
        <ul className="mt-4 space-y-3">
          {entries.map(({ product }) => (
            <li
              key={product.id}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="text-slate-600">
                {product.name}{" "}
                <span className="text-slate-400">× {product.quantity}</span>
              </span>
              <span className="font-semibold text-slate-900">
                {formatMoney(product.priceCents * product.quantity)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-600">Subtotal</dt>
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
      </aside>
    </div>
  );
}
