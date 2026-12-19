import Link from "next/link";
import { CartView } from "@/components/CartView";

export const metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-black tracking-tight text-slate-900">
        Your cart
      </h1>
      <CartView />
      <p className="mt-8 text-sm text-slate-500">
        Looking for something else?{" "}
        <Link href="/products" className="font-semibold text-brand-700 hover:text-brand-900">
          Continue shopping →
        </Link>
      </p>
    </div>
  );
}
