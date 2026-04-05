import { load } from "cheerio";
import { XMLParser } from "fast-xml-parser";
import fs from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { DEFAULT_SOURCE_ROOT } from "@/lib/constants";
import { stripHtml } from "@/lib/utils";
import type {
  CatalogCollection,
  CatalogData,
  CatalogImage,
  CatalogProduct,
  CatalogVariant,
  ProductCategory,
} from "@/types/catalog";

interface RawCollectionMeta {
  handle: string;
  title: string;
  description: string;
  productHandles: string[];
}

interface CollectionAccumulator {
  handle: string;
  title: string;
  description: string;
  productSlugs: Set<string>;
  coverImage: string | null;
}

const FASHION_ONLY_PREFIXES = ["bs-", "buttonscarves-", "everyday-", "halo-", "leena-", "soleil-"];

const PUBLIC_COLLECTION_BLOCKLIST = [
  "all-product-available",
  "all-products-bs-bsb",
  "all",
  "buttonscarves",
  "bs-anniversary-sale",
  "bs-10thanniversary",
  "bsb-non-discount",
  "bs-non-discounted-products",
  "bs-raya-campaign-2",
  "non-scarves-products",
];

const INTERNAL_COLLECTION_PATTERNS = [
  /promo/i,
  /anniv/i,
  /discount/i,
  /asset/i,
  /available/i,
  /all-products/i,
  /^all$/,
  /^bsb-/i,
];

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  parseTagValue: true,
  trimValues: true,
});

type RawShopifyProduct = {
  id: number | string;
  handle: string;
  title: string;
  variants: Array<{
    id: number | string;
    title: string;
    available: boolean;
    price: number;
    compare_at_price: number | null;
    sku: string | null;
    options: string[];
  }>;
  tags: string[];
  collections: Array<{
    handle: string;
    title: string;
    body_html?: string | null;
    image?: { src?: string | null } | null;
  }>;
  vendor: string;
};

function minorUnitsToRupiah(value: number | null | undefined) {
  if (!value) return null;
  return Math.round(value / 100);
}

function extractShopifyObject(html: string) {
  const marker = "SCASLShopifyProduct =";
  const startMarker = html.indexOf(marker);
  if (startMarker === -1) {
    throw new Error("SCASLShopifyProduct marker not found.");
  }

  const objectStart = html.indexOf("{", startMarker);
  if (objectStart === -1) {
    throw new Error("SCASLShopifyProduct object start not found.");
  }

  let depth = 0;
  let inString = false;
  let stringQuote = "";
  let escaped = false;
  let objectEnd = -1;

  for (let index = objectStart; index < html.length; index += 1) {
    const char = html[index];

    if (inString) {
      if (!escaped && char === stringQuote) {
        inString = false;
        stringQuote = "";
      }
      escaped = !escaped && char === "\\";
      continue;
    }

    if (char === "'" || char === '"') {
      inString = true;
      stringQuote = char;
      escaped = false;
      continue;
    }

    if (char === "{") {
      depth += 1;
    } else if (char === "}") {
      depth -= 1;
      if (depth === 0) {
        objectEnd = index;
        break;
      }
    }
  }

  if (objectEnd === -1) {
    throw new Error("SCASLShopifyProduct object end not found.");
  }

  const script = `var SCASLShopifyProduct; SCASLShopifyProduct = ${html.slice(
    objectStart,
    objectEnd + 1,
  )};`;
  const context = vm.createContext({});
  vm.runInContext(script, context);
  return (context as { SCASLShopifyProduct: RawShopifyProduct }).SCASLShopifyProduct;
}

function normalizeRemoteImageUrl(value: string) {
  if (!value) return null;

  const firstToken = value.trim().split(/\s+/)[0];
  if (!firstToken) return null;

  let normalized = firstToken
    .replace(/^http:\/\//i, "https://")
    .replace(/^\/\//, "https://")
    .replace(/^\.\.\//, "/");

  if (normalized.startsWith("/")) {
    normalized = `https://www.buttonscarves.com${normalized}`;
  }

  try {
    const url = new URL(normalized);
    const version = url.searchParams.get("v");
    url.search = version ? `?v=${version}` : "";
    return url.toString();
  } catch {
    return null;
  }
}

function extractBestImageUrl(srcset: string, src: string) {
  const fromSrcset =
    srcset
      .split(",")
      .map((entry) => normalizeRemoteImageUrl(entry))
      .find(Boolean) ?? null;

  return fromSrcset ?? normalizeRemoteImageUrl(src);
}

function extractGalleryImages(html: string, title: string) {
  const $ = load(html);
  const images: CatalogImage[] = [];
  const seen = new Set<string>();

  $("#Slider-Gallery-template--18358189031561__main img, .product__media-list img").each((_, element) => {
    const srcset = $(element).attr("srcset") ?? "";
    const src = $(element).attr("src") ?? "";
    const candidate = extractBestImageUrl(srcset, src);

    if (!candidate || seen.has(candidate)) {
      return;
    }

    seen.add(candidate);
    images.push({
      src: candidate,
      alt: title,
    });
  });

  return images;
}

function inferCategory(
  input: string[],
  handle: string,
  collectionHandles: string[],
  title: string,
): ProductCategory {
  const haystack = [...input, handle, ...collectionHandles, title].join(" ").toLowerCase();

  if (/(scarf|shawl|square|pashmina|voile|hijab)/.test(haystack)) return "Scarves";
  if (/(bag|wallet|pouch|backpack|tote|hobo|bucket|sling)/.test(haystack)) return "Bags";
  if (/(heels|sneaker|shoe|sandal|loafer|boot|ballerina|pump|wedges)/.test(haystack)) {
    return "Footwear";
  }
  if (/(dress|shirt|blouse|outer|tunic|cardigan|pants|skirt|knitwear|vest|apparel|top)/.test(haystack)) {
    return "Apparel";
  }
  if (/(prayer)/.test(haystack)) return "Prayer";
  if (/(brooch|jewelry|lanyard|sock|accessories|accessory)/.test(haystack)) return "Accessories";
  return "Lifestyle";
}

function inferSubcategory(tags: string[], title: string) {
  const typeTags = tags
    .filter((tag) => tag.toLowerCase().startsWith("type:"))
    .map((tag) => tag.slice(5).trim());
  return typeTags[0] ?? title.split("-")[0]?.trim() ?? "Fashion";
}

function extractColors(tags: string[]) {
  return tags
    .filter((tag) => tag.toLowerCase().startsWith("color:"))
    .map((tag) => tag.split(":")[1]?.trim())
    .filter((color): color is string => Boolean(color));
}

function isFashionProduct(handle: string) {
  if (handle.startsWith("bsb-")) return false;
  return FASHION_ONLY_PREFIXES.some((prefix) => handle.startsWith(prefix));
}

function isPublicCollection(handle: string, title: string, productCount: number) {
  if (productCount === 0) return false;
  if (PUBLIC_COLLECTION_BLOCKLIST.includes(handle)) return false;
  if (INTERNAL_COLLECTION_PATTERNS.some((pattern) => pattern.test(handle) || pattern.test(title))) {
    return false;
  }
  return true;
}

function getCollectionFromMap(
  collections: Map<string, CollectionAccumulator>,
  handle: string,
  title: string,
) {
  const existing = collections.get(handle);
  if (existing) return existing;

  const created: CollectionAccumulator = {
    handle,
    title,
    description: "",
    productSlugs: new Set<string>(),
    coverImage: null,
  };
  collections.set(handle, created);
  return created;
}

async function parseCollectionFeeds(sourceRoot: string) {
  const collectionsDir = path.join(sourceRoot, "collections");
  const entries = await fs.readdir(collectionsDir);
  const feeds = entries.filter((entry) => entry.endsWith(".atom"));
  const meta = new Map<string, RawCollectionMeta>();

  for (const feed of feeds) {
    const handle = feed.replace(/\.atom$/, "");
    const xml = await fs.readFile(path.join(collectionsDir, feed), "utf8");
    const parsed = parser.parse(xml);
    const feedNode = parsed.feed;
    const items = Array.isArray(feedNode.entry) ? feedNode.entry : feedNode.entry ? [feedNode.entry] : [];
    const productHandles = items
      .map((item: { link?: Array<{ href?: string }> | { href?: string } }) => {
        const links = Array.isArray(item.link) ? item.link : item.link ? [item.link] : [];
        const alternate = links.find((link) => typeof link.href === "string" && link.href.includes("/products/"));
        return alternate?.href?.split("/products/")[1] ?? null;
      })
      .filter((item: string | null): item is string => Boolean(item));

    meta.set(handle, {
      handle,
      title: typeof feedNode.title === "string" ? feedNode.title : handle,
      description: "",
      productHandles,
    });
  }

  return meta;
}

export async function buildCatalog(sourceRoot = DEFAULT_SOURCE_ROOT): Promise<CatalogData> {
  const productDir = path.join(sourceRoot, "products");
  const files = (await fs.readdir(productDir))
    .filter((entry) => entry.endsWith(".html"))
    .filter((entry) => !["orignalUrl.html", "POST.html", "redirectUrl.html", "urlString.html"].includes(entry));

  const collectionFeedMap = await parseCollectionFeeds(sourceRoot);
  const newArrivalOrder = new Map<string, number>();
  const newArrivalFeed = collectionFeedMap.get("buttonscarves-new-arrivals");
  newArrivalFeed?.productHandles.forEach((handle, index) => {
    newArrivalOrder.set(handle, index);
  });

  const collectionMap = new Map<string, CollectionAccumulator>();
  const products: CatalogProduct[] = [];

  for (const file of files) {
    const html = await fs.readFile(path.join(productDir, file), "utf8");
    let raw: RawShopifyProduct;

    try {
      raw = extractShopifyObject(html);
    } catch {
      continue;
    }

    if (!isFashionProduct(raw.handle)) {
      continue;
    }

    const $ = load(html);
    const title =
      $('meta[property="og:title"]').attr("content")?.trim() ||
      $('meta[name="twitter:title"]').attr("content")?.trim() ||
      raw.title;
    const description =
      $('meta[name="description"]').attr("content")?.trim() ||
      $('meta[property="og:description"]').attr("content")?.trim() ||
      "";
    const galleryImages = extractGalleryImages(html, title);
    const variants: CatalogVariant[] = raw.variants.map((variant) => ({
      id: String(variant.id),
      title: variant.title,
      available: Boolean(variant.available),
      price: minorUnitsToRupiah(variant.price) ?? 0,
      compareAtPrice: minorUnitsToRupiah(variant.compare_at_price),
      sku: variant.sku,
      options: variant.options ?? [],
    }));

    if (galleryImages.length === 0) {
      const fallbackFile = normalizeRemoteImageUrl(
        $('meta[property="og:image"]').attr("content") ?? "",
      );
      if (fallbackFile) {
        galleryImages.push({
          src: fallbackFile,
          alt: title,
        });
      }
    }

    const collectionHandles = raw.collections.map((collection) => collection.handle);
    const category = inferCategory(raw.tags, raw.handle, collectionHandles, title);
    const product: CatalogProduct = {
      id: String(raw.id),
      slug: raw.handle,
      handle: raw.handle,
      title,
      description,
      vendor: raw.vendor,
      category,
      subcategory: inferSubcategory(raw.tags, title),
      featured:
        collectionHandles.includes("buttonscarves-new-arrivals") ||
        raw.tags.some((tag) => tag.toLowerCase() === "new arrivals"),
      available: variants.some((variant) => variant.available),
      price: variants.reduce((lowest, variant) => Math.min(lowest, variant.price), Number.MAX_SAFE_INTEGER),
      compareAtPrice: variants.find((variant) => variant.compareAtPrice)?.compareAtPrice ?? null,
      colors: extractColors(raw.tags),
      tags: raw.tags,
      images: galleryImages,
      featuredImage: galleryImages[0]?.src ?? "",
      collectionHandles,
      collectionTitles: raw.collections.map((collection) => collection.title),
      variants,
      newArrivalRank: newArrivalOrder.get(raw.handle) ?? null,
    };

    if (product.price === Number.MAX_SAFE_INTEGER || !product.featuredImage) {
      continue;
    }

    products.push(product);

    raw.collections.forEach((collection) => {
      const bucket = getCollectionFromMap(collectionMap, collection.handle, collection.title);
      if (!bucket.description && collection.body_html) {
        bucket.description = stripHtml(collection.body_html);
      }
      if (!bucket.coverImage && collection.image?.src) {
        bucket.coverImage = normalizeRemoteImageUrl(collection.image.src);
      }
      if (!bucket.coverImage && product.featuredImage) {
        bucket.coverImage = product.featuredImage;
      }
      bucket.productSlugs.add(product.slug);
    });
  }

  collectionFeedMap.forEach((feed) => {
    if (!collectionMap.has(feed.handle)) return;
    const bucket = collectionMap.get(feed.handle)!;
    if (!bucket.description && feed.description) {
      bucket.description = feed.description;
    }
    feed.productHandles.forEach((handle) => {
      if (products.some((product) => product.slug === handle)) {
        bucket.productSlugs.add(handle);
      }
    });
  });

  const sortedProducts = products.sort((left, right) => {
    if (left.newArrivalRank !== null && right.newArrivalRank !== null) {
      return left.newArrivalRank - right.newArrivalRank;
    }
    if (left.newArrivalRank !== null) return -1;
    if (right.newArrivalRank !== null) return 1;
    if (left.featured !== right.featured) return Number(right.featured) - Number(left.featured);
    return left.title.localeCompare(right.title);
  });

  const productMap = new Map(sortedProducts.map((product) => [product.slug, product]));
  const collections: CatalogCollection[] = Array.from(collectionMap.values())
    .map((collection) => {
      const productSlugs = Array.from(collection.productSlugs).filter((slug) => productMap.has(slug));
      const title = collection.title.trim();
      return {
        slug: collection.handle,
        handle: collection.handle,
        title,
        description: collection.description || `Curated ${title.toLowerCase()} from the fashion archive.`,
        productSlugs: productSlugs.sort((left, right) => {
          const leftRank = newArrivalOrder.get(left) ?? Number.MAX_SAFE_INTEGER;
          const rightRank = newArrivalOrder.get(right) ?? Number.MAX_SAFE_INTEGER;
          return leftRank - rightRank;
        }),
        coverImage: collection.coverImage ?? productMap.get(productSlugs[0])?.featuredImage ?? "",
      };
    })
    .filter((collection) =>
      isPublicCollection(collection.handle, collection.title, collection.productSlugs.length),
    )
    .sort((left, right) => right.productSlugs.length - left.productSlugs.length || left.title.localeCompare(right.title));

  return {
    generatedAt: new Date().toISOString(),
    sourceRoot,
    stats: {
      productCount: sortedProducts.length,
      collectionCount: collections.length,
      categoryCount: new Set(sortedProducts.map((product) => product.category)).size,
    },
    products: sortedProducts,
    collections,
  };
}

export async function syncCatalogImages(catalog: CatalogData, sourceRoot = DEFAULT_SOURCE_ROOT) {
  void catalog;
  void sourceRoot;
}
