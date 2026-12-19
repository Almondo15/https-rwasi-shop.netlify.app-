import { query } from "@/lib/db";
import { attachItems } from "@/lib/orders";
import { formatDateTime, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { OrderStatusSelect } from "@/components/admin/OrderStatusSelect";
import type { Order, OrderWithItems } from "@/lib/types";

export const metadata = { title: "Orders · Admin" };

type OrderRow = Order & {
  customer_name: string;
  customer_email: string;
};

export default async function AdminOrdersPage() {
  const rows = await query<OrderRow>(
    `SELECT o.*, u.name AS customer_name, u.email AS customer_email
       FROM orders o JOIN users u ON u.id = o.user_id
      ORDER BY o.created_at DESC, o.id DESC`
  );
  const orders = (await attachItems(rows)) as OrderWithItems[];

  return (
    <div>
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">
          Orders
        </h1>
        <p className="text-sm text-slate-600">
          {orders.length} order{orders.length === 1 ? "" : "s"} total
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="card mt-6 p-10 text-center text-sm text-slate-500">
          No orders yet — they&apos;ll show up here as customers check out.
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900">
                      Order #{order.id}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="mt-1 text-sm text-slate-600">
                    {order.customer_name} · {order.customer_email}
                  </div>
                  <div className="text-xs text-slate-400">
                    {formatDateTime(order.created_at)} ·{" "}
                    {order.items.reduce((n, i) => n + i.quantity, 0)} item(s)
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-bold text-slate-900">
                      {formatMoney(order.total_cents)}
                    </div>
                    <div className="text-xs text-slate-400">
                      +{formatMoney(order.shipping_cents)} shipping
                    </div>
                  </div>
                  <OrderStatusSelect orderId={order.id} status={order.status} />
                </div>
              </div>

              <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Items
                  </div>
                  <ul className="mt-1.5 space-y-1 text-sm">
                    {order.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex justify-between gap-3 text-slate-700"
                      >
                        <span className="truncate">
                          {item.product_name}{" "}
                          <span className="text-slate-400">
                            × {item.quantity}
                          </span>
                        </span>
                        <span className="shrink-0 font-medium">
                          {formatMoney(item.unit_price_cents * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Ship to
                  </div>
                  <address className="mt-1.5 text-sm not-italic leading-relaxed text-slate-600">
                    {order.recipient_name}, {order.address_line1}
                    {order.address_line2 && <>, {order.address_line2}</>}
                    <br />
                    {order.city}, {order.postal_code}, {order.country}
                  </address>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
