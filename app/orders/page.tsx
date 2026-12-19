import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { attachItems } from "@/lib/orders";
import { formatDateTime, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import type { Order, OrderWithItems } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "My orders" };

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/orders");

  const orders = await query<Order>(
    `SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC, id DESC`,
    [user.id]
  );
  const withItems = (await attachItems(orders)) as OrderWithItems[];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-black tracking-tight text-slate-900">
        My orders
      </h1>
      <p className="mt-1 text-slate-600">
        Signed in as {user.email}
      </p>

      {withItems.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-14 text-center">
          <div className="text-4xl">📦</div>
          <p className="mt-3 text-lg font-semibold text-slate-700">
            No orders yet
          </p>
          <Link href="/products" className="btn-primary mt-6 inline-flex">
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {withItems.map((order) => (
            <li key={order.id}>
              <Link
                href={`/orders/${order.id}`}
                className="card block p-5 transition hover:shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900">
                      Order #{order.id}
                    </div>
                    <div className="text-sm text-slate-500">
                      {formatDateTime(order.created_at)} ·{" "}
                      {order.items.reduce((n, i) => n + i.quantity, 0)} item(s)
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={order.status} />
                    <span className="font-bold text-slate-900">
                      {formatMoney(order.total_cents)}
                    </span>
                  </div>
                </div>
                <div className="mt-3 truncate text-sm text-slate-600">
                  {order.items.map((i) => i.product_name).join(", ")}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
