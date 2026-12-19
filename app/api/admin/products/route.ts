import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { query, queryOne } from "@/lib/db";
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

/** POST /api/admin/products — create a product */
export async function POST(request: Request) {
  const denied = await ensureAdmin();
  if (denied) return denied;

  try {
    const body = await request.json();
    const name = asString(body.name, "Name", 160);
    const description = optionalString(body.description, "Description", 4000);
    const priceCents = asInt(body.priceCents ?? body.price, "Price", 0);
    const category = asString(body.category || "General", "Category", 60);
    const imageUrl = optionalString(body.imageUrl, "Image URL", 500);
    const stock = asInt(body.stock ?? 0, "Stock", 0);
    const featured = asBool(body.featured);
    const active = body.active === undefined ? true : asBool(body.active);

    // Derive a unique slug from the name.
    const base = slugify(name) || "product";
    let slug = base;
    for (let i = 2; i < 100; i++) {
      const clash = await queryOne(`SELECT id FROM products WHERE slug = $1`, [
        slug,
      ]);
      if (!clash) break;
      slug = `${base}-${i}`;
    }

    const product = await queryOne<Product>(
      `INSERT INTO products (name, slug, description, price_cents, category, image_url, stock, featured, active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [name, slug, description, priceCents, category, imageUrl || null, stock, featured, active]
    );

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    if (isValidationError(err)) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("create product error:", err);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}

/** GET /api/admin/products — full list incl. inactive (admin only) */
export async function GET() {
  const denied = await ensureAdmin();
  if (denied) return denied;

  try {
    const products = await query<Product>(
      `SELECT * FROM products ORDER BY created_at DESC, id DESC`
    );
    return NextResponse.json({ products });
  } catch (err) {
    console.error("admin list products error:", err);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}
