import Image from "next/image";
import { FiltersPanel } from "@/components/filters-panel";
import { ProductCard } from "@/components/product-card";
import { filterProducts, getAllCollections, getFacetData } from "@/lib/catalog";
import { readCatalogFilters } from "@/lib/catalog-query";
import { unwrapSearchParams, type PageSearchParams } from "@/lib/search-params";

export default async function ShopPage({
  searchParams,
}: {
  searchParams?: Promise<PageSearchParams>;
}) {
  const params = await unwrapSearchParams(searchParams);
  const filters = readCatalogFilters(params);
  const [products, facets, collections] = await Promise.all([
    filterProducts(filters),
    getFacetData(),
    getAllCollections(),
  ]);
  const heroCollection =
    collections.find((collection) => collection.slug === filters.collection) ??
    collections[0];

  return (
    <div className="page-shell py-6">
      {heroCollection ? (
        <section className="relative mb-8 overflow-hidden bg-[#f4f4f4]">
          <div className="relative aspect-[16/4.8]">
            <Image
              src={heroCollection.coverImage}
              alt={heroCollection.title}
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/25" />
            <div className="absolute bottom-0 left-0 p-6 text-white sm:p-10">
              <p className="text-[11px] uppercase tracking-[0.2em] text-white/80">Shop all</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">
                Fashion catalog
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-white/85">
                Discover scarves, bags, apparel, footwear, and lifestyle edits in a denser retail
                flow inspired by the Buttonscarves storefront.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      <div className="mb-6 flex flex-col gap-4 border-b border-black/8 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">Catalog</p>
          <h2 className="section-title">All products</h2>
        </div>
        <div className="flex flex-wrap gap-3 text-[11px] uppercase tracking-[0.18em] text-muted">
          <span>{products.length} products</span>
          <span>Remote archive imagery</span>
          <span>Guest checkout</span>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <FiltersPanel
          action="/shop"
          collections={collections}
          categories={facets.categories}
          colors={facets.colors}
          current={filters}
        />
        <div className="space-y-6">
          <div className="grid gap-4 border-b border-black/8 pb-4 sm:grid-cols-3">
            <div className="border border-black/8 px-4 py-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Merchandising</p>
              <p className="mt-2 text-sm text-ink">Dense retail grid and cleaner product rhythm.</p>
            </div>
            <div className="border border-black/8 px-4 py-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Checkout</p>
              <p className="mt-2 text-sm text-ink">COD and manual transfer are available.</p>
            </div>
            <div className="border border-black/8 px-4 py-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Source</p>
              <p className="mt-2 text-sm text-ink">Images are loaded directly from the live web CDN.</p>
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
