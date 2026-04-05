import { asArray, asNumber, asString, type PageSearchParams } from "@/lib/search-params";
import type { AvailabilityFilter, CatalogFilterInput, ProductSort } from "@/types/catalog";

const VALID_SORTS: ProductSort[] = ["featured", "newest", "price-asc", "price-desc"];
const VALID_AVAILABILITY: AvailabilityFilter[] = ["all", "in-stock", "sold-out"];

export function readCatalogFilters(params: PageSearchParams): CatalogFilterInput & {
  colors: string[];
  sort: ProductSort;
  availability: AvailabilityFilter;
} {
  const sort = asString(params.sort);
  const availability = asString(params.availability);

  return {
    q: asString(params.q),
    collection: asString(params.collection),
    category: asString(params.category),
    colors: asArray(params.color),
    minPrice: asNumber(params.minPrice),
    maxPrice: asNumber(params.maxPrice),
    sort: VALID_SORTS.includes(sort as ProductSort) ? (sort as ProductSort) : "featured",
    availability: VALID_AVAILABILITY.includes(availability as AvailabilityFilter)
      ? (availability as AvailabilityFilter)
      : "all",
  };
}
