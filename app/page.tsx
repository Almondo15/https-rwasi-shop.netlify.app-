import Link from "next/link";
import { query } from "@/lib/db";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

const CATEGORIES = [
  { name: "Apparel", emoji: "👕" },
  { name: "Bags", emoji: "🧳" },
  { name: "Accessories", emoji: "🧢" },
  { name: "Footwear", emoji: "👟" },
];

export default async function HomePage() {
  const featured = await query<Product>(
    `SELECT * FROM products WHERE active = true AND featured = true
      ORDER BY created_at DESC LIMIT 4`
  );
  const latest = featured.length
    ? featured
    : await query<Product>(
        `SELECT * FROM products WHERE active = true ORDER BY created_at DESC LIMIT 4`
      );

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-950 text-white">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800" />
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-300">
            New season · Winter 2026
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">
            Everyday essentials,
            <span className="text-brand-300"> made well.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-brand-100/90">
            Curated apparel, bags and accessories built to last — at prices
            that make sense. Free shipping on orders over $100.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/products" className="btn bg-white !text-brand-900 hover:bg-brand-50">
              Shop all products
            </Link>
            <Link
              href="/products?category=Apparel"
              className="btn border border-white/30 text-white hover:bg-white/10"
            >
              Browse apparel
            </Link>
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 text-center sm:grid-cols-3 sm:px-6">
          <div>
            <div className="text-2xl">🚚</div>
            <div className="mt-1 text-sm font-semibold text-slate-900">
              Free shipping over $100
            </div>
            <div className="text-xs text-slate-500">Otherwise flat $5 anywhere</div>
          </div>
          <div>
            <div className="text-2xl">↩️</div>
            <div className="mt-1 text-sm font-semibold text-slate-900">
              30-day returns
            </div>
            <div className="text-xs text-slate-500">No questions asked</div>
          </div>
          <div>
            <div className="text-2xl">🔒</div>
            <div className="mt-1 text-sm font-semibold text-slate-900">
              Secure checkout
            </div>
            <div className="text-xs text-slate-500">Your data stays yours</div>
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
              Featured this week
            </h2>
            <p className="mt-1 text-slate-600">
              The pieces everyone keeps coming back for.
            </p>
          </div>
          <Link
            href="/products"
            className="hidden shrink-0 text-sm font-semibold text-brand-700 hover:text-brand-900 sm:block"
          >
            View all →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {latest.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
        {latest.length === 0 && (
          <p className="mt-8 rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
            No products yet — check back soon.
          </p>
        )}
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <h2 className="text-2xl font-black tracking-tight text-slate-900">
          Shop by category
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/products?category=${cat.name}`}
              className="card flex flex-col items-center gap-2 p-6 text-center transition hover:-translate-y-1 hover:shadow-md"
            >
              <span className="text-3xl">{cat.emoji}</span>
              <span className="font-semibold text-slate-900">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
