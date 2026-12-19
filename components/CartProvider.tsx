"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CartProduct = {
  id: number;
  name: string;
  priceCents: number;
  imageUrl: string | null;
  stock: number;
};

export type CartEntry = { product: CartQuantity };
export type CartQuantity = CartProduct & { quantity: number };

type CartContextValue = {
  entries: CartEntry[];
  count: number;
  subtotalCents: number;
  add: (product: CartProduct, quantity?: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
};

const STORAGE_KEY = "rwasi_cart_v1";
const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): CartEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<CartEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setEntries(readStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      /* storage full or unavailable — cart simply won't persist */
    }
  }, [entries, hydrated]);

  const add = useCallback((product: CartProduct, quantity = 1) => {
    setEntries((prev) => {
      const existing = prev.find((e) => e.product.id === product.id);
      if (existing) {
        return prev.map((e) =>
          e.product.id === product.id
            ? {
                ...e,
                product: {
                  ...e.product,
                  quantity: Math.min(
                    Math.max(1, e.product.quantity + quantity),
                    Math.max(product.stock, 1),
                    99
                  ),
                },
              }
            : e
        );
      }
      return [
        ...prev,
        { product: { ...product, quantity: Math.min(quantity, 99) } },
      ];
    });
  }, []);

  const setQuantity = useCallback((productId: number, quantity: number) => {
    setEntries((prev) =>
      prev
        .map((e) =>
          e.product.id === productId
            ? { ...e, product: { ...e.product, quantity } }
            : e
        )
        .filter((e) => e.product.quantity > 0)
    );
  }, []);

  const remove = useCallback((productId: number) => {
    setEntries((prev) => prev.filter((e) => e.product.id !== productId));
  }, []);

  const clear = useCallback(() => setEntries([]), []);

  const value = useMemo<CartContextValue>(() => {
    const count = entries.reduce((n, e) => n + e.product.quantity, 0);
    const subtotalCents = entries.reduce(
      (n, e) => n + e.product.priceCents * e.product.quantity,
      0
    );
    return { entries, count, subtotalCents, add, setQuantity, remove, clear };
  }, [entries, add, setQuantity, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
