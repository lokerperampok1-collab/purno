import Image from "next/image";
import { notFound } from "next/navigation";
import { FiltersPanel } from "@/components/filters-panel";
import { ProductCard } from "@/components/product-card";
import {
  filterProducts,
  getAllCollections,
  getCollectionBySlug,
  getFacetData,
  getProductsByCollection,
} from "@/lib/catalog";
import { readCatalogFilters } from "@/lib/catalog-query";
import { unwrapSearchParams, type PageSearchParams } from "@/lib/search-params";

export default async function CollectionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<PageSearchParams>;
}) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();

  const rawParams = await unwrapSearchParams(searchParams);
  const filters = {
    ...readCatalogFilters(rawParams),
    collection: slug,
  };
  const baseProducts = await getProductsByCollection(slug);
  const products = await filterProducts(filters);
  const [facets, collections] = await Promise.all([getFacetData(baseProducts), getAllCollections()]);

  return (
    <div className="page-shell py-6">
      <section className="relative mb-8 overflow-hidden bg-[#f4f4f4]">
        <div className="relative aspect-[16/4.8]">
          <Image src={collection.coverImage} alt={collection.title} fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-black/25" />
          <div className="absolute bottom-0 left-0 p-6 text-white sm:p-10">
            <p className="text-[11px] uppercase tracking-[0.2em] text-white/80">Collection</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">{collection.title}</h1>
            <p className="mt-3 max-w-xl text-sm leading-7 text-white/85">{collection.description}</p>
          </div>
        </div>
      </section>

      <div className="mb-6 flex items-end justify-between border-b border-black/8 pb-5">
        <div>
          <p className="eyebrow">Collection edit</p>
          <h2 className="section-title">{collection.title}</h2>
        </div>
        <div className="flex flex-wrap gap-3 text-[11px] uppercase tracking-[0.18em] text-muted">
          <span>{products.length} products</span>
          <span>Remote archive imagery</span>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <FiltersPanel
          action={`/collections/${slug}`}
          collections={collections}
          categories={facets.categories}
          colors={facets.colors}
          current={filters}
          lockedCollection={slug}
        />
        <div className="space-y-6">
          <div className="grid gap-4 border-b border-black/8 pb-4 sm:grid-cols-3">
            <div className="border border-black/8 px-4 py-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Collection</p>
              <p className="mt-2 text-sm text-ink">{collection.title}</p>
            </div>
            <div className="border border-black/8 px-4 py-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Browse</p>
              <p className="mt-2 text-sm text-ink">Filter by category, color, availability, and price.</p>
            </div>
            <div className="border border-black/8 px-4 py-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Checkout</p>
              <p className="mt-2 text-sm text-ink">COD and manual transfer are available.</p>
            </div>
          </div>
          <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
