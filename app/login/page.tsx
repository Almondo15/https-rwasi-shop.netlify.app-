import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getCurrentUser();
  const { next } = await searchParams;
  if (user) redirect(next && next.startsWith("/") ? next : "/");

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="card p-7">
        <h1 className="text-2xl font-black tracking-tight text-slate-900">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Sign in to check out and track your orders.
        </p>

        <div className="mt-5 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
          <span className="font-semibold">Demo accounts</span>
          <div className="mt-1 space-y-0.5 font-mono">
            <div>admin@rwasi.shop · Admin123!</div>
            <div>customer@rwasi.shop · Customer123!</div>
          </div>
        </div>

        <LoginForm next={next} />

        <p className="mt-5 text-center text-sm text-slate-600">
          No account yet?{" "}
          <Link
            href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}
            className="font-semibold text-brand-700 hover:text-brand-900"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
