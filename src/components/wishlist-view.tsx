"use client";

import { ProductCard } from "@/components/product-card";
import { useWishlistStore } from "@/stores/wishlist-store";
import type { CatalogProduct } from "@/types/catalog";

export function WishlistView({ products }: { products: CatalogProduct[] }) {
  const slugs = useWishlistStore((state) => state.slugs);
  const visibleProducts = products.filter((product) => slugs.includes(product.slug));

  if (visibleProducts.length === 0) {
    return (
      <div className="glass-panel p-10 text-center">
        <p className="eyebrow">Wishlist</p>
        <h2 className="display-title mt-4 text-4xl">No saved pieces yet.</h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          Tap the heart on any product card and it will stay here until you are ready to add it to cart.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {visibleProducts.map((product) => (
        <ProductCard key={product.slug} product={product} />
      ))}
    </div>
  );
}
