import Link from "next/link";
import { query } from "@/lib/db";
import type { Product } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export const metadata = { title: "Shop" };

const ALL_CATEGORIES = ["All", "Apparel", "Bags", "Accessories", "Footwear"];

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const activeCategory =
    category && ALL_CATEGORIES.includes(category) ? category : "All";

  const conditions = [`active = true`];
  const params: unknown[] = [];
  if (activeCategory !== "All") {
    params.push(activeCategory);
    conditions.push(`category = $${params.length}`);
  }
  if (q) {
    params.push(`%${q}%`);
    conditions.push(
      `(name ILIKE $${params.length} OR description ILIKE $${params.length})`
    );
  }

  const products = await query<Product>(
    `SELECT * FROM products WHERE ${conditions.join(" AND ")}
      ORDER BY featured DESC, created_at DESC, id DESC`,
    params
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900">
            {activeCategory === "All" ? "All products" : activeCategory}
          </h1>
          <p className="mt-1 text-slate-600">
            {products.length} product{products.length === 1 ? "" : "s"}
            {q ? ` matching “${q}”` : ""}
          </p>
        </div>

        <form className="flex gap-2" action="/products" method="GET">
          {activeCategory !== "All" && (
            <input type="hidden" name="category" value={activeCategory} />
          )}
          <input
            type="search"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Search products…"
            className="input !w-56"
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {ALL_CATEGORIES.map((cat) => {
          const isActive = cat === activeCategory;
          const href =
            cat === "All"
              ? "/products"
              : `/products?category=${encodeURIComponent(cat)}`;
          return (
            <Link
              key={cat}
              href={href}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                isActive
                  ? "bg-brand-700 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {cat}
            </Link>
          );
        })}
      </div>

      {products.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 p-14 text-center">
          <p className="text-lg font-semibold text-slate-700">
            No products found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try a different search or category.
          </p>
          <Link href="/products" className="btn-secondary mt-5 inline-flex">
            Clear filters
          </Link>
        </div>
      )}
    </div>
  );
}
