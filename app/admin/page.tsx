import Link from "next/link";
import { query, queryOne } from "@/lib/db";
import { formatDateTime, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import type { OrderStatus } from "@/lib/types";

export const metadata = { title: "Admin" };

type RecentOrder = {
  id: number;
  status: OrderStatus;
  total_cents: number;
  created_at: string;
  customer_name: string;
};

export default async function AdminDashboardPage() {
  const [stats, revenue, recentOrders, lowStock] = await Promise.all([
    queryOne<{
      products: number;
      orders: number;
      customers: number;
      pending: number;
    }>(
      `SELECT
         (SELECT count(*) FROM products) AS products,
         (SELECT count(*) FROM orders) AS orders,
         (SELECT count(*) FROM users WHERE role = 'customer') AS customers,
         (SELECT count(*) FROM orders WHERE status = 'pending') AS pending`
    ),
    queryOne<{ total: number }>(
      `SELECT COALESCE(sum(total_cents), 0)::bigint AS total
         FROM orders WHERE status <> 'cancelled'`
    ),
    query<RecentOrder>(
      `SELECT o.id, o.status, o.total_cents, o.created_at,
              u.name AS customer_name
         FROM orders o JOIN users u ON u.id = o.user_id
        ORDER BY o.created_at DESC LIMIT 6`
    ),
    query<{ id: number; name: string; stock: number }>(
      `SELECT id, name, stock FROM products
        WHERE active = true AND stock <= 10
        ORDER BY stock ASC LIMIT 6`
    ),
  ]);

  const cards = [
    {
      label: "Revenue",
      value: formatMoney(revenue?.total ?? 0),
      hint: "all non-cancelled orders",
      href: "/admin/orders",
    },
    {
      label: "Orders",
      value: String(stats?.orders ?? 0),
      hint: `${stats?.pending ?? 0} awaiting payment`,
      href: "/admin/orders",
    },
    {
      label: "Products",
      value: String(stats?.products ?? 0),
      hint: "in catalog",
      href: "/admin/products",
    },
    {
      label: "Customers",
      value: String(stats?.customers ?? 0),
      hint: "registered accounts",
      href: "/admin",
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="text-sm text-slate-600">
            Store overview at a glance.
          </p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          + New product
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="card p-5 hover:shadow-md">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {card.label}
            </div>
            <div className="mt-1.5 text-2xl font-black text-slate-900">
              {card.value}
            </div>
            <div className="mt-1 text-xs text-slate-500">{card.hint}</div>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Recent orders</h2>
            <Link
              href="/admin/orders"
              className="text-sm font-semibold text-brand-700 hover:text-brand-900"
            >
              View all →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No orders yet — they&apos;ll appear here as customers check out.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900">
                      #{order.id} · {order.customer_name}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatDateTime(order.created_at)}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <StatusBadge status={order.status} />
                    <span className="text-sm font-bold text-slate-900">
                      {formatMoney(order.total_cents)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5">
          <h2 className="font-bold text-slate-900">Low stock</h2>
          {lowStock.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Everything is well stocked. 🎉
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {lowStock.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="truncate font-medium text-slate-700 hover:text-brand-800"
                  >
                    {product.name}
                  </Link>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                      product.stock === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {product.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
