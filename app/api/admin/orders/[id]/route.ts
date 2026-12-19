import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { query, queryOne } from "@/lib/db";
import { asString, isValidationError } from "@/lib/validate";
import type { Order } from "@/lib/types";

const VALID_STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"];

/** PATCH /api/admin/orders/[id] — update an order's status */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 }
    );
  }

  try {
    const { id } = await params;
    const orderId = Number.parseInt(id, 10);
    if (!Number.isFinite(orderId)) {
      return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
    }

    const body = await request.json();
    const status = asString(body.status, "Status", 20);
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: `Status must be one of: ${VALID_STATUSES.join(", ")}` },
        { status: 400 }
      );
    }

    // Cancelling an order returns its stock to inventory.
    const existing = await queryOne<Order>(
      `SELECT * FROM orders WHERE id = $1`,
      [orderId]
    );
    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    if (status === "cancelled" && existing.status !== "cancelled") {
      await query(
        `UPDATE products p
            SET stock = p.stock + oi.quantity,
                updated_at = now()
           FROM order_items oi
          WHERE oi.order_id = $1 AND oi.product_id = p.id`,
        [orderId]
      );
    }

    const order = await queryOne<Order>(
      `UPDATE orders SET status = $1, updated_at = now()
        WHERE id = $2
        RETURNING *`,
      [status, orderId]
    );

    return NextResponse.json({ order });
  } catch (err) {
    if (isValidationError(err)) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("update order error:", err);
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
