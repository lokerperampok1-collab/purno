"use client";

import Image from "next/image";
import Link from "next/link";
import { DEFAULT_SHIPPING_COST } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import type { CartItemInput, CatalogProduct, CatalogVariant } from "@/types/catalog";

interface ResolvedCartItem {
  item: CartItemInput;
  product: CatalogProduct;
  variant: CatalogVariant;
  subtotal: number;
}

export function CartView({ products }: { products: CatalogProduct[] }) {
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const productMap = new Map(products.map((product) => [product.slug, product]));

  const resolvedItems = items
    .map((item) => {
      const product = productMap.get(item.slug);
      if (!product) return null;
      const variant =
        product.variants.find((candidate) => candidate.id === item.variantId) ?? product.variants[0];
      if (!variant) return null;
      return {
        item,
        product,
        variant,
        subtotal: variant.price * item.quantity,
      };
    })
    .filter((entry): entry is ResolvedCartItem => Boolean(entry));

  const subtotal = resolvedItems.reduce((sum, entry) => sum + entry.subtotal, 0);
  const total = subtotal + (resolvedItems.length > 0 ? DEFAULT_SHIPPING_COST : 0);

  if (resolvedItems.length === 0) {
    return (
      <div className="glass-panel border-black/8 p-10 text-center">
        <p className="eyebrow">Shopping bag</p>
        <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-ink">Your bag is empty.</h2>
        <p className="mt-3 text-sm leading-7 text-muted">
          Browse the latest edit and add your favorite pieces to continue.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex rounded-full border border-black bg-black px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-white hover:text-black"
        >
          Browse the catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
      <div className="space-y-4">
        {resolvedItems.map(({ item, product, variant, subtotal }) => (
          <div
            key={`${item.slug}:${item.variantId ?? "default"}`}
            className="glass-panel flex flex-col gap-5 border-black/8 p-5 sm:flex-row"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f4f4f4] sm:w-28">
              <Image src={product.featuredImage} alt={product.title} fill sizes="160px" className="object-cover" />
            </div>
            <div className="flex flex-1 flex-col justify-between gap-5 sm:flex-row sm:items-start">
              <div className="flex-1">
                <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{product.category}</p>
                <Link href={`/products/${product.slug}`} className="mt-2 block text-lg font-medium text-ink">
                  {product.title}
                </Link>
                <p className="mt-1 text-sm text-muted">
                  {variant.title === "Default Title" ? "Default variant" : variant.title}
                </p>
                <p className="mt-3 text-sm font-semibold text-ink">{formatCurrency(variant.price)}</p>
              </div>
              <div className="space-y-4 sm:min-w-[210px]">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuantity(item.slug, item.quantity - 1, item.variantId)}
                    className="h-10 w-10 border border-black/10 bg-white"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(item.slug, item.quantity + 1, item.variantId)}
                    className="h-10 w-10 border border-black/10 bg-white"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.slug, item.variantId)}
                    className="border border-black/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
                  >
                    Remove
                  </button>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Subtotal</p>
                  <p className="mt-2 text-lg font-semibold text-ink">{formatCurrency(subtotal)}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <aside className="glass-panel h-fit space-y-5 border-black/8 p-6">
        <div>
          <p className="eyebrow">Order summary</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-ink">Review bag</h2>
        </div>
        <div className="space-y-3 text-sm text-muted">
          <div className="flex items-center justify-between">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Shipping</span>
            <span>{formatCurrency(DEFAULT_SHIPPING_COST)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-black/8 pt-3 text-base font-semibold text-ink">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
        <Link
          href="/checkout"
          className="inline-flex w-full justify-center rounded-full border border-black bg-black px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-white hover:text-black"
        >
          Proceed to checkout
        </Link>
      </aside>
    </div>
  );
}
