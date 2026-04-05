"use client";

import Link from "next/link";
import { Heart, Search, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/stores/cart-store";
import { useWishlistStore } from "@/stores/wishlist-store";

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[0.65rem] font-bold text-white">
      {count}
    </span>
  );
}

export function HeaderActions() {
  const cartCount = useCartStore((state) => state.items.reduce((sum, item) => sum + item.quantity, 0));
  const wishlistCount = useWishlistStore((state) => state.slugs.length);

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/search"
        className="relative inline-flex h-10 w-10 items-center justify-center border border-black/10 bg-white transition hover:border-black"
        aria-label="Search"
      >
        <Search className="h-4 w-4" />
      </Link>
      <Link
        href="/wishlist"
        className="relative inline-flex h-10 w-10 items-center justify-center border border-black/10 bg-white transition hover:border-black"
        aria-label="Wishlist"
      >
        <Heart className="h-4 w-4" />
        <CountBadge count={wishlistCount} />
      </Link>
      <Link
        href="/cart"
        className="relative inline-flex h-10 w-10 items-center justify-center border border-black/10 bg-white transition hover:border-black"
        aria-label="Cart"
      >
        <ShoppingBag className="h-4 w-4" />
        <CountBadge count={cartCount} />
      </Link>
    </div>
  );
}
