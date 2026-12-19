import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <div className="text-lg font-black tracking-tight text-brand-900">
            RWASI<span className="text-brand-500">.</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-slate-500">
            Everyday essentials, made well. Curated apparel and accessories
            built to last.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Shop</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>
              <Link href="/products" className="hover:text-brand-800">
                All products
              </Link>
            </li>
            <li>
              <Link href="/products?category=Apparel" className="hover:text-brand-800">
                Apparel
              </Link>
            </li>
            <li>
              <Link href="/products?category=Bags" className="hover:text-brand-800">
                Bags
              </Link>
            </li>
            <li>
              <Link
                href="/products?category=Accessories"
                className="hover:text-brand-800"
              >
                Accessories
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Account</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>
              <Link href="/orders" className="hover:text-brand-800">
                Order history
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-brand-800">
                Sign in
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-brand-800">
                Create account
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Good to know</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>Free shipping over $100</li>
            <li>30-day returns</li>
            <li>Secure checkout</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-100 py-6 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} RWASI Shop. All rights reserved.
      </div>
    </footer>
  );
}
