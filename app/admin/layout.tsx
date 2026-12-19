import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

/**
 * Server-side guard for the whole /admin subtree: resolves the session
 * from the cookie, validates it against the sessions table, and requires
 * the admin role. (middleware.ts already bounces cookie-less visitors.)
 */
export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/login?next=/admin");
  }

  return (
    <div className="min-h-[70vh] bg-slate-100/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row">
        <aside className="lg:w-60 lg:shrink-0">
          <div className="card p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Admin panel
                </div>
                <div className="truncate font-bold text-slate-900">
                  {admin.name}
                </div>
              </div>
              <Link
                href="/"
                className="text-xs font-semibold text-brand-700 hover:text-brand-900"
              >
                Store ↗
              </Link>
            </div>
            <div className="mt-4">
              <AdminNav />
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
