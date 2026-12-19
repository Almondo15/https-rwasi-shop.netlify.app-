import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { attachItems } from "@/lib/orders";
import type { Order, OrderWithItems } from "@/lib/types";

type OrderRow = Order & {
  customer_name: string;
  customer_email: string;
};

/** GET /api/admin/orders — every order with customer info (admin only) */
export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 }
    );
  }

  try {
    const orders = await query<OrderRow>(
      `SELECT o.*, u.name AS customer_name, u.email AS customer_email
         FROM orders o
         JOIN users u ON u.id = o.user_id
        ORDER BY o.created_at DESC, o.id DESC`
    );
    const withItems: OrderWithItems[] = await attachItems(orders);
    return NextResponse.json({ orders: withItems });
  } catch (err) {
    console.error("admin list orders error:", err);
    return NextResponse.json(
      { error: "Failed to load orders" },
      { status: 500 }
    );
  }
}
