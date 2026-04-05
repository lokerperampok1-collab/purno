import Image from "next/image";
import Link from "next/link";
import type { CatalogCollection } from "@/types/catalog";

export function CollectionCard({
  collection,
  productCount,
}: {
  collection: CatalogCollection;
  productCount: number;
}) {
  return (
    <Link href={`/collections/${collection.slug}`} className="group block overflow-hidden bg-white">
      <div className="relative aspect-[0.88] overflow-hidden bg-[#f5f5f5]">
        <Image
          src={collection.coverImage}
          alt={collection.title}
          fill
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="border-x border-b border-black/8 px-4 py-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.22em] text-muted">{productCount} items</p>
        <h3 className="mt-2 text-[16px] font-medium text-ink">{collection.title}</h3>
        <p className="mx-auto mt-2 line-clamp-2 max-w-xs text-sm leading-6 text-muted">{collection.description}</p>
      </div>
    </Link>
  );
}
