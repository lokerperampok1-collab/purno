import { FiltersPanel } from "@/components/filters-panel";
import { ProductCard } from "@/components/product-card";
import { filterProducts, getAllCollections, getFacetData } from "@/lib/catalog";
import { readCatalogFilters } from "@/lib/catalog-query";
import { asString, unwrapSearchParams, type PageSearchParams } from "@/lib/search-params";

export default async function SearchPage({
  searchParams,
}: {
  searchParams?: Promise<PageSearchParams>;
}) {
  const params = await unwrapSearchParams(searchParams);
  const filters = readCatalogFilters(params);
  const products = await filterProducts(filters);
  const query = asString(params.q);
  const [facets, collections] = await Promise.all([getFacetData(), getAllCollections()]);

  return (
    <div className="page-shell py-10">
      <div className="mb-10 max-w-2xl space-y-4">
        <p className="eyebrow">Search</p>
        <h1 className="display-title text-5xl text-ink">
          {query ? `Results for "${query}"` : "Search the archive"}
        </h1>
        <p className="text-sm leading-7 text-muted">
          Query by silhouette, material, category, collection, or color.
        </p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
        <FiltersPanel
          action="/search"
          collections={collections}
          categories={facets.categories}
          colors={facets.colors}
          current={filters}
        />
        <div className="space-y-6">
          <p className="text-sm text-muted">{products.length} matches</p>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
