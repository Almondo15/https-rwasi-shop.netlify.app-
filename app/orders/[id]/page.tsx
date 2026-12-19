import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getOrderWithItems } from "@/lib/orders";
import { formatDateTime, formatMoney } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orderId = Number.parseInt(id, 10);
  if (!Number.isFinite(orderId)) notFound();

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/orders/${orderId}`);

  const order = await getOrderWithItems(orderId);
  if (!order) notFound();
  if (order.user_id !== user.id && user.role !== "admin") notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-brand-200 bg-brand-50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-brand-950">
              Thanks — your order is in!
            </h1>
            <p className="mt-1 text-sm text-brand-800">
              Order <span className="font-bold">#{order.id}</span> placed on{" "}
              {formatDateTime(order.created_at)}
            </p>
          </div>
          <StatusBadge status={order.status} />
        </div>
      </div>

      <div className="card mt-6 p-6">
        <h2 className="text-lg font-bold text-slate-900">Items</h2>
        <ul className="mt-4 divide-y divide-slate-100">
          {order.items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 py-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                {item.product_image && (
                  <Image
                    src={item.product_image}
                    alt={item.product_name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-slate-900">
                  {item.product_name}
                </div>
                <div className="text-sm text-slate-500">
                  {formatMoney(item.unit_price_cents)} × {item.quantity}
                </div>
              </div>
              <div className="font-semibold text-slate-900">
                {formatMoney(item.unit_price_cents * item.quantity)}
              </div>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-600">Subtotal</dt>
            <dd className="font-semibold">{formatMoney(order.subtotal_cents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-600">Shipping</dt>
            <dd className="font-semibold">
              {order.shipping_cents === 0
                ? "Free"
                : formatMoney(order.shipping_cents)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-3 text-base">
            <dt className="font-bold text-slate-900">Total</dt>
            <dd className="font-bold text-slate-900">
              {formatMoney(order.total_cents)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="card mt-6 p-6">
        <h2 className="text-lg font-bold text-slate-900">
          Shipping to {order.recipient_name}
        </h2>
        <address className="mt-2 not-italic text-sm leading-relaxed text-slate-600">
          {order.address_line1}
          {order.address_line2 && (
            <>
              <br />
              {order.address_line2}
            </>
          )}
          <br />
          {order.city}, {order.postal_code}
          <br />
          {order.country}
        </address>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/orders" className="btn-secondary">
          ← All orders
        </Link>
        <Link href="/products" className="btn-primary">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
