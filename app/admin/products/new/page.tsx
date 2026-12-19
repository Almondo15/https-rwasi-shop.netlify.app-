import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = { title: "New product · Admin" };

export default function NewProductPage() {
  return (
    <div>
      <h1 className="text-2xl font-black tracking-tight text-slate-900">
        New product
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Add an item to the store catalog.
      </p>
      <div className="mt-6">
        <ProductForm />
      </div>
    </div>
  );
}
