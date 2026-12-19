"use client";

import { useState } from "react";
import { useCart, type CartProduct } from "./CartProvider";

type Props = {
  product: CartProduct;
  compact?: boolean;
};

export function AddToCartButton({ product, compact = false }: Props) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    add(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  }

  if (compact) {
    return (
      <button
        onClick={handleAdd}
        className="btn-primary !px-4 !py-2 !text-xs"
        aria-label={`Add ${product.name} to cart`}
      >
        {added ? "Added ✓" : "Add"}
      </button>
    );
  }

  return (
    <button onClick={handleAdd} className="btn-primary w-full sm:w-auto">
      {added ? "Added to cart ✓" : "Add to cart"}
    </button>
  );
}
