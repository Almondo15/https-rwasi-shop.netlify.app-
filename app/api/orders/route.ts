import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { attachItems, createOrder, OrderError } from "@/lib/orders";
import { asString, isValidationError } from "@/lib/validate";
import type { Order, OrderWithItems, SessionUser } from "@/lib/types";

/** GET /api/orders — the signed-in customer's orders */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }

  try {
    const orders = await query<Order>(
      `SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC, id DESC`,
      [user.id]
    );
    const withItems = await attachItems(orders);
    return NextResponse.json({ orders: withItems });
  } catch (err) {
    console.error("list orders error:", err);
    return NextResponse.json(
      { error: "Failed to load orders" },
      { status: 500 }
    );
  }
}

/** POST /api/orders — place a new order from the cart */
export async function POST(request: Request) {
  const user: SessionUser | null = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to place your order" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
    }
    const items = body.items.map(
      (item: { productId: unknown; quantity: unknown }) => ({
        productId: Number(item.productId),
        quantity: Number(item.quantity),
      })
    );

    const shipping = {
      recipientName: asString(
        body.shipping?.recipientName,
        "Recipient name",
        120
      ),
      addressLine1: asString(body.shipping?.addressLine1, "Address", 200),
      addressLine2:
        typeof body.shipping?.addressLine2 === "string"
          ? body.shipping.addressLine2
          : undefined,
      city: asString(body.shipping?.city, "City", 100),
      postalCode: asString(body.shipping?.postalCode, "Postal code", 20),
      country: asString(body.shipping?.country, "Country", 80),
    };

    const orderId = await createOrder({
      userId: user.id,
      items,
      shipping,
    });

    return NextResponse.json({ orderId }, { status: 201 });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    if (isValidationError(err)) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("create order error:", err);
    return NextResponse.json(
      { error: "Failed to place your order" },
      { status: 500 }
    );
  }
}
