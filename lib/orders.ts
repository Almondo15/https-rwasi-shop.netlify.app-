import { query, queryOne } from "./db";
import { shippingFor } from "./shipping";
import type { Order, OrderItem, OrderWithItems, Product } from "./types";

export { FREE_SHIPPING_THRESHOLD_CENTS, SHIPPING_FLAT_CENTS, shippingFor } from "./shipping";

export async function attachItems<T extends { id: number }>(
  orders: T[]
): Promise<Array<T & { items: OrderItem[] }>> {
  if (orders.length === 0) return [];
  const ids = orders.map((o) => o.id);
  const items = await query<OrderItem>(
    `SELECT * FROM order_items WHERE order_id = ANY($1::bigint[]) ORDER BY id`,
    [ids]
  );
  return orders.map((order) => ({
    ...order,
    items: items.filter((item) => item.order_id === order.id),
  }));
}

export async function getOrderWithItems(
  orderId: number
): Promise<OrderWithItems | null> {
  const order = await queryOne<Order>(`SELECT * FROM orders WHERE id = $1`, [
    orderId,
  ]);
  if (!order) return null;
  const [withItems] = await attachItems([order]);
  return withItems;
}

export type NewOrderInput = {
  userId: number;
  items: Array<{ productId: number; quantity: number }>;
  shipping: {
    recipientName: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    postalCode: string;
    country: string;
  };
};

export class OrderError extends Error {}

/**
 * Creates an order inside a single transaction: validates stock, prices
 * the cart from the database (never trusting the client), decrements
 * stock, and records immutable line items.
 */
export async function createOrder(input: NewOrderInput): Promise<number> {
  const client = await (await import("./db")).pool.connect();
  try {
    await client.query("BEGIN");

    // Validate cart lines and lock product rows while pricing.
    let subtotal = 0;
    const lines: Array<{
      product: Product;
      quantity: number;
    }> = [];

    for (const line of input.items) {
      const quantity = Math.floor(line.quantity);
      if (!Number.isFinite(line.productId) || line.productId <= 0) {
        throw new OrderError("Invalid product in cart");
      }
      if (!Number.isFinite(quantity) || quantity < 1 || quantity > 99) {
        throw new OrderError("Invalid quantity in cart");
      }

      const { rows } = await client.query<Product>(
        `SELECT * FROM products WHERE id = $1 AND active = true FOR UPDATE`,
        [line.productId]
      );
      const product = rows[0];
      if (!product) {
        throw new OrderError("A product in your cart is no longer available");
      }
      if (product.stock < quantity) {
        throw new OrderError(
          `Only ${product.stock} left of "${product.name}"`
        );
      }

      subtotal += product.price_cents * quantity;
      lines.push({ product, quantity });
    }

    if (lines.length === 0) {
      throw new OrderError("Your cart is empty");
    }

    const shippingCents = shippingFor(subtotal);
    const totalCents = subtotal + shippingCents;

    const { rows: orderRows } = await client.query(
      `INSERT INTO orders (
         user_id, status, subtotal_cents, shipping_cents, total_cents,
         recipient_name, address_line1, address_line2, city, postal_code, country
       ) VALUES ($1,'pending',$2,$3,$4,$5,$6,$7,$8,$9,$10)
       RETURNING id`,
      [
        input.userId,
        subtotal,
        shippingCents,
        totalCents,
        input.shipping.recipientName,
        input.shipping.addressLine1,
        input.shipping.addressLine2 || null,
        input.shipping.city,
        input.shipping.postalCode,
        input.shipping.country,
      ]
    );
    const orderId = orderRows[0].id as number;

    for (const { product, quantity } of lines) {
      await client.query(
        `INSERT INTO order_items
           (order_id, product_id, product_name, product_image, unit_price_cents, quantity)
         VALUES ($1,$2,$3,$4,$5,$6)`,
        [
          orderId,
          product.id,
          product.name,
          product.image_url,
          product.price_cents,
          quantity,
        ]
      );
      await client.query(
        `UPDATE products SET stock = stock - $1, updated_at = now() WHERE id = $2`,
        [quantity, product.id]
      );
    }

    await client.query("COMMIT");
    return orderId;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
