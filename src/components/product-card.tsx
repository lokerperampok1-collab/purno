"use client";

import Image from "next/image";
import Link from "next/link";
import { WishlistButton } from "@/components/wishlist-button";
import { formatCurrency } from "@/lib/utils";
import type { CatalogProduct } from "@/types/catalog";

export function ProductCard({ product }: { product: CatalogProduct }) {
  return (
    <article className="group relative bg-white transition">
      <div className="absolute right-3 top-3 z-10">
        <WishlistButton slug={product.slug} />
      </div>
      <Link href={`/products/${product.slug}`} className="block">
        <div className="relative aspect-[0.79] overflow-hidden bg-[#f4f4f4]">
          <Image
            src={product.featuredImage}
            alt={product.title}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-[1.02]"
          />
          {!product.available ? (
            <span className="absolute bottom-4 left-4 bg-black px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white">
              Sold out
            </span>
          ) : null}
        </div>
      </Link>
      <div className="border-x border-b border-black/8 px-4 pb-4 pt-3 text-center">
        <p className="text-[10px] uppercase tracking-[0.22em] text-muted">{product.category}</p>
        <Link href={`/products/${product.slug}`} className="mt-2 block">
          <h3 className="line-clamp-2 text-[14px] font-medium leading-6 text-ink">{product.title}</h3>
        </Link>
        <div className="mt-2 flex items-end justify-center gap-2">
          <span className="text-sm font-semibold text-ink">{formatCurrency(product.price)}</span>
          {product.compareAtPrice ? (
            <span className="text-xs text-muted line-through">
              {formatCurrency(product.compareAtPrice)}
            </span>
          ) : null}
        </div>
        <span className="mt-3 inline-flex text-[10px] font-semibold uppercase tracking-[0.22em] text-ink">
          View product
        </span>
      </div>
    </article>
  );
}
