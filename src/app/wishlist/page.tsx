import { WishlistView } from "@/components/wishlist-view";
import { getAllProducts } from "@/lib/catalog";

export default async function WishlistPage() {
  const products = await getAllProducts();

  return (
    <div className="page-shell py-10">
      <div className="mb-10 max-w-2xl space-y-4">
        <p className="eyebrow">Wishlist</p>
        <h1 className="display-title text-5xl text-ink">Saved for later</h1>
      </div>
      <WishlistView products={products} />
    </div>
  );
}
