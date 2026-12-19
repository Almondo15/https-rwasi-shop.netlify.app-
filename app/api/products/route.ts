import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { query } from "@/lib/db";
import type { Product } from "@/lib/types";

/**
 * Public product listing.
 * Only active products are exposed unless the caller is an admin
 * (admins may pass ?includeInactive=true from the dashboard).
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const q = searchParams.get("q");
    const featured = searchParams.get("featured");
    const includeInactive = searchParams.get("includeInactive") === "true";

    const user = await getCurrentUser();
    const isAdmin = user?.role === "admin";
    const showAll = includeInactive && isAdmin;

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (!showAll) conditions.push(`active = true`);
    if (category && category !== "All") {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }
    if (q) {
      params.push(`%${q}%`);
      conditions.push(
        `(name ILIKE $${params.length} OR description ILIKE $${params.length} OR category ILIKE $${params.length})`
      );
    }
    if (featured === "true") conditions.push(`featured = true`);

    const where = conditions.length
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

    const products = await query<Product>(
      `SELECT * FROM products ${where} ORDER BY created_at DESC, id DESC`,
      params
    );
    return NextResponse.json({ products });
  } catch (err) {
    console.error("list products error:", err);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}
