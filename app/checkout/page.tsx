import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { CheckoutForm } from "@/components/CheckoutForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/checkout");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-black tracking-tight text-slate-900">
        Checkout
      </h1>
      <p className="mt-1 text-slate-600">
        Signing in as <span className="font-semibold">{user.email}</span>
      </p>
      <CheckoutForm />
    </div>
  );
}
