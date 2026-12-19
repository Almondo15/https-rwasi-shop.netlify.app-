import Link from "next/link";
import type { SessionUser } from "@/lib/types";
import { CartBadge } from "./CartBadge";
import { LogoutButton } from "./LogoutButton";

export function Header({ user }: { user: SessionUser | null }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-xl font-black tracking-tight text-brand-900"
          >
            RWASI<span className="text-brand-500">.</span>
          </Link>
          <nav className="hidden items-center gap-4 text-sm font-medium text-slate-600 sm:flex">
            <Link href="/products" className="hover:text-brand-800">
              Shop
            </Link>
            <Link href="/products?category=Apparel" className="hover:text-brand-800">
              Apparel
            </Link>
            <Link href="/products?category=Accessories" className="hover:text-brand-800">
              Accessories
            </Link>
            {user && (
              <Link href="/orders" className="hover:text-brand-800">
                My orders
              </Link>
            )}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="rounded-full bg-brand-100 px-3 py-1 text-brand-800 hover:bg-brand-200"
              >
                Admin
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <CartBadge />
          {user ? (
            <div className="flex items-center gap-3">
              <span className="hidden text-slate-600 sm:inline">
                Hi, <span className="font-semibold">{user.name.split(" ")[0]}</span>
              </span>
              <LogoutButton />
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-secondary !py-2">
                Sign in
              </Link>
              <Link href="/register" className="btn-primary !py-2 hidden sm:inline-flex">
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
