import { NextResponse } from "next/server";
import { createSession, hashPassword } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { asEmail, asString, isValidationError } from "@/lib/validate";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = asString(body.name, "Name", 120);
    const email = asEmail(body.email);
    const password = asString(body.password, "Password", 200);

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    const existing = await queryOne(`SELECT id FROM users WHERE email = $1`, [
      email,
    ]);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const user = await queryOne<{ id: number }>(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'customer')
       RETURNING id`,
      [name, email, passwordHash]
    );
    if (!user) throw new Error("Failed to create user");

    await createSession(
      { id: user.id },
      request.headers.get("user-agent")
    );

    return NextResponse.json(
      { user: { id: user.id, name, email, role: "customer" } },
      { status: 201 }
    );
  } catch (err) {
    if (isValidationError(err)) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("register error:", err);
    return NextResponse.json(
      { error: "Something went wrong creating your account" },
      { status: 500 }
    );
  }
}
