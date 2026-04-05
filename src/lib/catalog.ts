import {
  getLiveCatalogData,
  getLiveCollectionProducts,
  getLiveHomepageData,
  getLiveProductDetail,
} from "@/lib/buttonscarves-live";
import { CATEGORY_LABELS } from "@/lib/constants";
import type {
  CatalogFilterInput,
  CatalogProduct,
  ProductSort,
} from "@/types/catalog";

function sortProducts(products: CatalogProduct[], sort: ProductSort = "featured") {
  const clone = [...products];
  clone.sort((left, right) => {
    if (sort === "price-asc") return left.price - right.price;
    if (sort === "price-desc") return right.price - left.price;
    if (sort === "newest") {
      const leftRank = left.newArrivalRank ?? Number.MAX_SAFE_INTEGER;
      const rightRank = right.newArrivalRank ?? Number.MAX_SAFE_INTEGER;
      return leftRank - rightRank || left.title.localeCompare(right.title);
    }

    if (left.featured !== right.featured) return Number(right.featured) - Number(left.featured);
    if (left.newArrivalRank !== null || right.newArrivalRank !== null) {
      return (left.newArrivalRank ?? Number.MAX_SAFE_INTEGER) - (right.newArrivalRank ?? Number.MAX_SAFE_INTEGER);
    }
    return left.title.localeCompare(right.title);
  });
  return clone;
}

export async function getCatalogData() {
  return getLiveCatalogData();
}

export async function getHomepageData() {
  return getLiveHomepageData();
}

export async function getAllProducts() {
  return (await getLiveCatalogData()).products;
}

export async function getProductBySlug(slug: string) {
  try {
    return await getLiveProductDetail(slug);
  } catch {
    return (await getAllProducts()).find((product) => product.slug === slug) ?? null;
  }
}

export async function getCollectionBySlug(slug: string) {
  const collections = (await getLiveCatalogData()).collections;
  const collection = collections.find((item) => item.slug === slug);
  if (!collection) return null;

  const products = await getProductsByCollection(slug);
  return {
    ...collection,
    productSlugs: products.map((product) => product.slug),
    productsCount: products.length || collection.productsCount || 0,
  };
}

export async function getProductsByCollection(slug: string) {
  try {
    return await getLiveCollectionProducts(slug);
  } catch {
    const catalog = await getLiveCatalogData();
    return catalog.products.filter((product) => product.collectionHandles.includes(slug));
  }
}

export async function filterProducts(filters: CatalogFilterInput = {}) {
  const colors = new Set(filters.colors ?? []);
  const query = filters.q?.trim().toLowerCase();
  const baseProducts = filters.collection
    ? await getProductsByCollection(filters.collection)
    : await getAllProducts();

  const filtered = baseProducts.filter((product) => {
    if (filters.category && product.category !== filters.category) {
      return false;
    }

    if (colors.size > 0 && !product.colors.some((color) => colors.has(color))) {
      return false;
    }

    if (typeof filters.minPrice === "number" && product.price < filters.minPrice) {
      return false;
    }

    if (typeof filters.maxPrice === "number" && product.price > filters.maxPrice) {
      return false;
    }

    if (filters.availability === "in-stock" && !product.available) {
      return false;
    }

    if (filters.availability === "sold-out" && product.available) {
      return false;
    }

    if (query) {
      const haystack = [
        product.title,
        product.description,
        product.category,
        product.subcategory,
        product.tags.join(" "),
        product.collectionTitles.join(" "),
      ]
        .join(" ")
        .toLowerCase();

      if (!haystack.includes(query)) {
        return false;
      }
    }

    return true;
  });

  return sortProducts(filtered, filters.sort);
}

export async function getHomepageCollections() {
  return (await getLiveCatalogData()).collections.slice(0, 6);
}

export async function getFeaturedProducts(limit = 8) {
  return sortProducts(
    (await getAllProducts()).filter((product) => product.featured),
    "featured",
  ).slice(0, limit);
}

export async function getNewArrivals(limit = 8) {
  return sortProducts(await getAllProducts(), "newest").slice(0, limit);
}

export async function getRelatedProducts(product: CatalogProduct, limit = 4) {
  const related = (await getAllProducts()).filter(
    (candidate) =>
      candidate.slug !== product.slug &&
      (candidate.category === product.category ||
        candidate.collectionHandles.some((handle) => product.collectionHandles.includes(handle))),
  );
  return sortProducts(related, "featured").slice(0, limit);
}

export async function getFacetData(products?: CatalogProduct[]) {
  const sourceProducts = products ?? (await getAllProducts());
  const allCollections = await getAllCollections();

  return {
    categories: CATEGORY_LABELS.filter((category) =>
      sourceProducts.some((product) => product.category === category),
    ),
    colors: [...new Set(sourceProducts.flatMap((product) => product.colors))].sort(),
    collections: allCollections.filter((collection) => {
      if (collection.productsCount) return collection.productsCount > 0;
      return collection.productSlugs.some((slug) =>
        sourceProducts.some((product) => product.slug === slug),
      );
    }),
    priceRange: {
      min: sourceProducts.reduce((min, product) => Math.min(min, product.price), Number.MAX_SAFE_INTEGER),
      max: sourceProducts.reduce((max, product) => Math.max(max, product.price), 0),
    },
  };
}

export async function getAllCollections() {
  return (await getLiveCatalogData()).collections;
}

export async function serializeProduct(product: CatalogProduct) {
  return {
    ...product,
    relatedProducts: await getRelatedProducts(product),
  };
}
