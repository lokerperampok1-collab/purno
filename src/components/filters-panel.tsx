import type { AvailabilityFilter, CatalogCollection, ProductSort } from "@/types/catalog";

export function FiltersPanel({
  action,
  collections,
  categories,
  colors,
  current,
  lockedCollection,
}: {
  action: string;
  collections: CatalogCollection[];
  categories: string[];
  colors: string[];
  current: {
    q?: string;
    collection?: string;
    category?: string;
    colors: string[];
    minPrice?: number;
    maxPrice?: number;
    availability: AvailabilityFilter;
    sort: ProductSort;
  };
  lockedCollection?: string;
}) {
  return (
    <form action={action} className="glass-panel sticky top-28 space-y-6 border-black/8 bg-white p-5">
      {lockedCollection ? <input type="hidden" name="collection" value={lockedCollection} /> : null}

      <div className="border-b border-black/8 pb-4">
        <p className="eyebrow">Filter & sort</p>
        <p className="mt-2 text-sm leading-6 text-muted">
          Refine the catalog by collection, category, color, availability, and price.
        </p>
      </div>

      <div className="space-y-3">
        <p className="eyebrow">Search</p>
        <input
          className="field"
          type="search"
          name="q"
          defaultValue={current.q}
          placeholder="Search products"
        />
      </div>

      {!lockedCollection ? (
        <div className="space-y-3">
          <p className="eyebrow">Collection</p>
          <select className="field" name="collection" defaultValue={current.collection ?? ""}>
            <option value="">All collections</option>
            {collections.map((collection) => (
              <option key={collection.slug} value={collection.slug}>
                {collection.title}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="space-y-3">
        <p className="eyebrow">Category</p>
        <select className="field" name="category" defaultValue={current.category ?? ""}>
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <div className="space-y-3">
          <p className="eyebrow">Sort</p>
          <select className="field" name="sort" defaultValue={current.sort}>
            <option value="featured">Featured</option>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>

        <div className="space-y-3">
          <p className="eyebrow">Availability</p>
          <select className="field" name="availability" defaultValue={current.availability}>
            <option value="all">All</option>
            <option value="in-stock">In stock</option>
            <option value="sold-out">Sold out</option>
          </select>
        </div>
      </div>

      <div className="space-y-4">
        <p className="eyebrow">Color</p>
        <div className="grid grid-cols-2 gap-2 text-sm text-muted">
          {colors.slice(0, 12).map((color) => (
            <label key={color} className="flex items-center gap-2 border border-black/8 px-3 py-2">
              <input
                type="checkbox"
                name="color"
                value={color}
                defaultChecked={current.colors.includes(color)}
              />
              <span>{color}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-3">
          <p className="eyebrow">Min price</p>
          <input className="field" type="number" name="minPrice" min={0} defaultValue={current.minPrice} />
        </div>
        <div className="space-y-3">
          <p className="eyebrow">Max price</p>
          <input className="field" type="number" name="maxPrice" min={0} defaultValue={current.maxPrice} />
        </div>
      </div>

      <button
        type="submit"
        className="inline-flex w-full items-center justify-center rounded-full border border-black bg-black px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-white hover:text-black"
      >
        Apply filters
      </button>
    </form>
  );
}
