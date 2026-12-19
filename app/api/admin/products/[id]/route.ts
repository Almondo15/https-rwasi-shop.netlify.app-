import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { slugify } from "@/lib/format";
import {
  asBool,
  asInt,
  asString,
  isValidationError,
  optionalString,
} from "@/lib/validate";
import type { Product } from "@/lib/types";

async function ensureAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json(
      { error: "Admin access required" },
      { status: 403 }
    );
  }
  return null;
}

/** PUT /api/admin/products/[id] — update a product */
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await ensureAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const productId = Number.parseInt(id, 10);
    if (!Number.isFinite(productId)) {
      return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
    }

    const existing = await queryOne<Product>(
      `SELECT * FROM products WHERE id = $1`,
      [productId]
    );
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const body = await request.json();
    const name = asString(body.name ?? existing.name, "Name", 160);
    const description = optionalString(
      body.description ?? existing.description,
      "Description",
      4000
    );
    const priceCents = asInt(
      body.priceCents ?? existing.price_cents,
      "Price",
      0
    );
    const category = asString(
      body.category ?? existing.category,
      "Category",
      60
    );
    const imageUrl = optionalString(
      body.imageUrl ?? existing.image_url ?? "",
      "Image URL",
      500
    );
    const stock = asInt(body.stock ?? existing.stock, "Stock", 0);
    const featured = body.featured === undefined ? existing.featured : asBool(body.featured);
    const active = body.active === undefined ? existing.active : asBool(body.active);

    const product = await queryOne<Product>(
      `UPDATE products
          SET name = $1,
              description = $2,
              price_cents = $3,
              category = $4,
              image_url = $5,
              stock = $6,
              featured = $7,
              active = $8,
              updated_at = now()
        WHERE id = $9
        RETURNING *`,
      [
        name,
        description,
        priceCents,
        category,
        imageUrl || null,
        stock,
        featured,
        active,
        productId,
      ]
    );

    return NextResponse.json({ product });
  } catch (err) {
    if (isValidationError(err)) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("update product error:", err);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

/** DELETE /api/admin/products/[id] — delete a product */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = await ensureAdmin();
  if (denied) return denied;

  try {
    const { id } = await params;
    const productId = Number.parseInt(id, 10);
    if (!Number.isFinite(productId)) {
      return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
    }

    const deleted = await queryOne<{ id: number }>(
      `DELETE FROM products WHERE id = $1 RETURNING id`,
      [productId]
    );
    if (!deleted) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("delete product error:", err);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 }
    );
  }
}
