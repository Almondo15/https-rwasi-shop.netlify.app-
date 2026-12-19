"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  productId: number;
  productName: string;
};

export function DeleteProductButton({ productId, productName }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Delete "${productName}"? This can't be undone.`
    );
    if (!confirmed) return;

    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Delete failed");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={handleDelete}
        disabled={busy}
        className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 ring-1 ring-slate-200 hover:bg-red-50 disabled:opacity-50"
      >
        {busy ? "…" : "Delete"}
      </button>
      {error && (
        <div className="absolute right-0 top-full z-10 mt-1 whitespace-nowrap rounded bg-red-600 px-2 py-1 text-[11px] font-medium text-white shadow">
          {error}
        </div>
      )}
    </div>
  );
}
