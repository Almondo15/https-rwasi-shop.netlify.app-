import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { query, queryOne } from "./db";
import type { Role, SessionUser } from "./types";

export const SESSION_COOKIE = "rwasi_session";
const SESSION_TTL_DAYS = 7;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

/** Creates a DB-backed session and sets the httpOnly cookie. */
export async function createSession(
  user: Pick<SessionUser, "id">,
  userAgent?: string | null
): Promise<void> {
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 86_400_000);

  await query(
    `INSERT INTO sessions (token, user_id, expires_at, user_agent)
     VALUES ($1, $2, $3, $4)`,
    [token, user.id, expiresAt, userAgent ?? null]
  );

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

/** Removes the current session from the DB and clears the cookie. */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await query(`DELETE FROM sessions WHERE token = $1`, [token]);
    cookieStore.delete(SESSION_COOKIE);
  }
}

/** Resolves the logged-in user from the session cookie (or null). */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const user = await queryOne<SessionUser>(
    `SELECT u.id, u.name, u.email, u.role
       FROM sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.token = $1
        AND s.expires_at > now()`,
    [token]
  );
  return user ?? null;
}

/** Returns the user only if they have the admin role. */
export async function getCurrentAdmin(): Promise<SessionUser | null> {
  const user = await getCurrentUser();
  return user && user.role === "admin" ? user : null;
}

export type { Role };
