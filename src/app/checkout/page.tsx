import { CheckoutForm } from "@/components/checkout-form";
import { getAllProducts } from "@/lib/catalog";

export default async function CheckoutPage() {
  const products = await getAllProducts();

  return (
    <div className="page-shell py-8">
      <div className="mb-8 border-b border-black/8 pb-5">
        <p className="eyebrow">Checkout</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl">Guest checkout</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
          Complete your details, review the order, and place your purchase using COD or manual transfer.
        </p>
      </div>
      <CheckoutForm products={products} />
    </div>
  );
}
