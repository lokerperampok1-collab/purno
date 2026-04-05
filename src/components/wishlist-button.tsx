"use client";

import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWishlistStore } from "@/stores/wishlist-store";

export function WishlistButton({ slug }: { slug: string }) {
  const slugs = useWishlistStore((state) => state.slugs);
  const toggle = useWishlistStore((state) => state.toggle);
  const active = slugs.includes(slug);

  return (
    <button
      type="button"
      onClick={() => toggle(slug)}
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center border transition",
        active
          ? "border-black bg-black text-white"
          : "border-black/10 bg-white/90 text-ink hover:border-black",
      )}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
    >
      <Heart className={cn("h-4 w-4", active && "fill-current")} />
    </button>
  );
}
