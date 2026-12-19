"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/types";

type Props = {
  product?: Product;
};

const CATEGORIES = ["Apparel", "Bags", "Accessories", "Footwear", "General"];

export function ProductForm({ product }: Props) {
  const router = useRouter();
  const isEdit = Boolean(product);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setBusy(true);

    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get("name"),
      description: form.get("description"),
      // Price is entered in dollars; stored as integer cents.
      priceCents: Math.round(Number(form.get("price")) * 100),
      category: form.get("category"),
      imageUrl: form.get("imageUrl"),
      stock: Number(form.get("stock")),
      featured: form.get("featured") === "on",
      active: form.get("active") === "on",
    };

    if (!Number.isFinite(payload.priceCents) || payload.priceCents < 0) {
      setError("Please enter a valid price");
      setBusy(false);
      return;
    }

    try {
      const res = await fetch(
        isEdit ? `/api/admin/products/${product!.id}` : `/api/admin/products`,
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Save failed");
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error — please try again");
    } finally {
      setBusy(false);
    }
  }

  const priceDefault =
    product !== undefined ? (product.price_cents / 100).toFixed(2) : "";

  return (
    <form onSubmit={handleSubmit} className="card max-w-2xl p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="name">
            Product name *
          </label>
          <input
            id="name"
            name="name"
            required
            maxLength={160}
            defaultValue={product?.name}
            className="input"
            placeholder="Classic Linen Shirt"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="description">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            rows={5}
            maxLength={4000}
            defaultValue={product?.description}
            className="input resize-y"
            placeholder="Tell customers what makes it great…"
          />
        </div>

        <div>
          <label className="label" htmlFor="price">
            Price (USD) *
          </label>
          <input
            id="price"
            name="price"
            type="number"
            required
            min="0"
            step="0.01"
            defaultValue={priceDefault}
            className="input"
            placeholder="49.00"
          />
        </div>

        <div>
          <label className="label" htmlFor="stock">
            Stock quantity *
          </label>
          <input
            id="stock"
            name="stock"
            type="number"
            required
            min="0"
            step="1"
            defaultValue={product?.stock ?? 0}
            className="input"
            placeholder="0"
          />
        </div>

        <div>
          <label className="label" htmlFor="category">
            Category
          </label>
          <select
            id="category"
            name="category"
            defaultValue={product?.category ?? "Apparel"}
            className="input"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="imageUrl">
            Image URL
          </label>
          <input
            id="imageUrl"
            name="imageUrl"
            maxLength={500}
            defaultValue={product?.image_url ?? ""}
            className="input"
            placeholder="/images/products/… or https://…"
          />
        </div>

        <div className="flex items-center gap-6 sm:col-span-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              name="featured"
              defaultChecked={product?.featured ?? false}
              className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-600"
            />
            Featured on homepage
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              name="active"
              defaultChecked={product?.active ?? true}
              className="h-4 w-4 rounded border-slate-300 text-brand-700 focus:ring-brand-600"
            />
            Visible in store
          </label>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <button type="submit" disabled={busy} className="btn-primary">
          {busy ? "Saving…" : isEdit ? "Save changes" : "Create product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="btn-secondary"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
