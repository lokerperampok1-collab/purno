"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import type { CatalogProduct } from "@/types/catalog";

export function AddToCartButton({
  product,
  className,
}: {
  product: CatalogProduct;
  className?: string;
}) {
  const addItem = useCartStore((state) => state.addItem);
  const [flash, setFlash] = useState(false);
  const defaultVariant = product.variants[0];

  return (
    <button
      type="button"
      disabled={!product.available}
      onClick={() => {
        if (!defaultVariant) return;
        addItem({
          slug: product.slug,
          quantity: 1,
          variantId: defaultVariant.id,
        });
        setFlash(true);
        window.setTimeout(() => setFlash(false), 1200);
      }}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] transition",
        product.available
          ? "border-black bg-white text-black hover:bg-black hover:text-white"
          : "cursor-not-allowed border-sand bg-sand text-muted",
        className,
      )}
    >
      <ShoppingBag className="h-4 w-4" />
      {product.available ? (flash ? "Added" : "Add to cart") : "Sold out"}
    </button>
  );
}
