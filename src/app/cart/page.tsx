import { CartView } from "@/components/cart-view";
import { getAllProducts } from "@/lib/catalog";

export default async function CartPage() {
  const products = await getAllProducts();

  return (
    <div className="page-shell py-8">
      <div className="mb-8 border-b border-black/8 pb-5">
        <p className="eyebrow">Shopping bag</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl">Cart</h1>
      </div>
      <CartView products={products} />
    </div>
  );
}
