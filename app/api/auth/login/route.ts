import { NextResponse } from "next/server";
import { createSession, verifyPassword } from "@/lib/auth";
import { queryOne } from "@/lib/db";
import { asEmail, asString, isValidationError } from "@/lib/validate";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = asEmail(body.email);
    const password = asString(body.password, "Password", 200);

    const user = await queryOne<{
      id: number;
      name: string;
      email: string;
      role: "admin" | "customer";
      password_hash: string;
    }>(
      `SELECT id, name, email, role, password_hash FROM users WHERE email = $1`,
      [email]
    );

    const valid = user && (await verifyPassword(password, user.password_hash));
    if (!valid) {
      return NextResponse.json(
        { error: "Incorrect email or password" },
        { status: 401 }
      );
    }

    await createSession({ id: user!.id }, request.headers.get("user-agent"));

    return NextResponse.json({
      user: {
        id: user!.id,
        name: user!.name,
        email: user!.email,
        role: user!.role,
      },
    });
  } catch (err) {
    if (isValidationError(err)) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("login error:", err);
    return NextResponse.json(
      { error: "Something went wrong signing you in" },
      { status: 500 }
    );
  }
}
