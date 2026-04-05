import { unstable_cache } from "next/cache";
import { type Cheerio, load } from "cheerio";
import type { AnyNode } from "domhandler";
import fallbackRawCatalog from "@/data/generated/catalog.json";
import { CATEGORY_LABELS, LIVE_SITE_URL, SITE_LOGO_URL } from "@/lib/constants";
import { stripHtml } from "@/lib/utils";
import type {
  CatalogCollection,
  CatalogData,
  CatalogImage,
  CatalogProduct,
  CatalogVariant,
} from "@/types/catalog";

interface RawStorefrontVariant {
  id: number | string;
  title: string;
  available: boolean;
  price: string | number | null;
  compare_at_price: string | number | null;
  sku: string | null;
  option1?: string | null;
  option2?: string | null;
  option3?: string | null;
}

interface RawStorefrontImage {
  src: string;
}

interface RawStorefrontProduct {
  id: number | string;
  title: string;
  handle: string;
  body_html: string;
  published_at: string | null;
  created_at?: string | null;
  vendor: string;
  product_type: string;
  tags: string[];
  variants: RawStorefrontVariant[];
  images: RawStorefrontImage[];
}

interface RawStorefrontCollection {
  id: number | string;
  title: string;
  handle: string;
  description: string;
  image: { src?: string | null } | null;
  products_count: number;
}

interface RawProductHtmlCollection {
  handle: string;
  title: string;
  body_html?: string | null;
}

interface RawProductHtml {
  id: number | string;
  handle: string;
  title: string;
  vendor: string;
  tags: string[];
  variants: Array<{
    id: number | string;
    title: string;
    available: boolean;
    price: number;
    compare_at_price: number | null;
    sku: string | null;
    options: string[];
  }>;
  collections: RawProductHtmlCollection[];
}

interface HomepageBanner {
  href: string;
  desktopImage: string;
  mobileImage: string;
}

interface HomepageCategoryTile {
  title: string;
  href: string;
  image: string;
}

interface HomepageFeaturedSection {
  title: string;
  href: string;
  desktopImage: string | null;
  mobileImage: string | null;
  accentImage: string | null;
  products: CatalogProduct[];
}

export interface HomepageData {
  logoUrl: string;
  hero: HomepageBanner | null;
  categories: HomepageCategoryTile[];
  featuredSections: HomepageFeaturedSection[];
  serviceBadges: string[];
}

const fallbackCatalog = fallbackRawCatalog as CatalogData;
const fallbackProductsBySlug = new Map(
  fallbackCatalog.products.map((product) => [product.slug, product]),
);
const fallbackCollectionsBySlug = new Map(
  fallbackCatalog.collections.map((collection) => [collection.slug, collection]),
);

const FETCH_LIMIT = 250;
const REVALIDATE_SECONDS = 15 * 60;
const MAX_RETRIES = 3;

let lastGoodCatalog: CatalogData | null = null;
let lastGoodHomepageData: HomepageData | null = null;
const lastGoodProductMap = new Map<string, CatalogProduct>();
const lastGoodCollectionProducts = new Map<string, CatalogProduct[]>();

function sleep(milliseconds: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function normalizeRemoteImageUrl(value: string | null | undefined) {
  if (!value) return null;

  const firstToken = value.trim().split(/\s+/)[0];
  if (!firstToken) return null;

  let normalized = firstToken
    .replace(/^http:\/\//i, "https://")
    .replace(/^\/\//, "https://")
    .replace(/^\.\.\//, "/");

  if (normalized.startsWith("/")) {
    normalized = `${LIVE_SITE_URL}${normalized}`;
  }

  try {
    return new URL(normalized).toString();
  } catch {
    return null;
  }
}

async function fetchText(pathname: string) {
  const url = pathname.startsWith("http") ? pathname : `${LIVE_SITE_URL}${pathname}`;
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          "accept-language": "en-US,en;q=0.9,id;q=0.8",
        },
        next: {
          revalidate: REVALIDATE_SECONDS,
        },
      });

      if (!response.ok) {
        throw new Error(`Request failed for ${url}: ${response.status}`);
      }

      return await response.text();
    } catch (error) {
      lastError = error;
      if (attempt < MAX_RETRIES) {
        await sleep(300 * attempt);
      }
    }
  }

  throw lastError instanceof Error ? lastError : new Error(`Request failed for ${url}.`);
}

async function fetchJson<T>(pathname: string) {
  return JSON.parse(await fetchText(pathname)) as T;
}

async function fetchPaginated<T extends { handle: string }>(
  pathname: string,
  key: string,
) {
  const items: T[] = [];
  const seen = new Set<string>();

  for (let page = 1; page <= 20; page += 1) {
    const separator = pathname.includes("?") ? "&" : "?";
    const response = await fetchJson<Record<string, T[]>>(
      `${pathname}${separator}limit=${FETCH_LIMIT}&page=${page}`,
    );
    const batch = response[key] ?? [];

    if (batch.length === 0) {
      break;
    }

    batch.forEach((item) => {
      if (seen.has(item.handle)) return;
      seen.add(item.handle);
      items.push(item);
    });

    if (batch.length < FETCH_LIMIT) {
      break;
    }
  }

  return items;
}

function extractColors(tags: string[]) {
  return tags
    .filter((tag) => tag.toLowerCase().startsWith("color:"))
    .map((tag) => tag.split(":")[1]?.trim())
    .filter((value): value is string => Boolean(value));
}

function parseRupiah(value: string | number | null | undefined) {
  if (value === null || value === undefined) return null;
  const parsed = typeof value === "number" ? value : Number.parseFloat(value);
  return Number.isFinite(parsed) ? Math.round(parsed) : null;
}

function inferCategory(haystack: string) {
  if (/(scarf|shawl|square|pashmina|voal|hijab)/.test(haystack)) return "Scarves";
  if (/(bag|wallet|pouch|backpack|tote|hobo|bucket|sling|satchel)/.test(haystack)) return "Bags";
  if (/(heels|sneaker|shoe|sandal|loafer|boot|ballerina|pump|wedges|slip-on|footwear)/.test(haystack)) {
    return "Footwear";
  }
  if (/(dress|shirt|blouse|outer|tunic|cardigan|pants|skirt|knitwear|vest|apparel|top|jacket|denim|activewear|coat)/.test(haystack)) {
    return "Apparel";
  }
  if (/prayer/.test(haystack)) return "Prayer";
  if (/(brooch|jewelry|lanyard|sock|accessor|pin|earring|bracelet|necklace)/.test(haystack)) {
    return "Accessories";
  }
  return "Lifestyle";
}

function isFashionProduct(raw: RawStorefrontProduct) {
  const haystack = [raw.product_type, raw.title, raw.handle, ...raw.tags].join(" ").toLowerCase();

  if (raw.handle.startsWith("bsb-")) return false;
  if (/(beauty|perfume|parfum|lip|serum|cleanser|skincare|makeup|cushion)/.test(haystack)) {
    return false;
  }
  if (/(home living|home and living|hampers|mukena pouch set|room spray|plate|mug|bowl|tea set|jar|blanket|candle)/.test(haystack)) {
    return false;
  }

  return true;
}

function isFashionCollection(collection: RawStorefrontCollection) {
  const haystack = [collection.title, collection.handle, stripHtml(collection.description || "")]
    .join(" ")
    .toLowerCase();

  if (collection.products_count === 0) return false;
  if (collection.handle === "all" || collection.handle === "buttonscarves") return false;
  if (/^bsb-/i.test(collection.handle)) return false;
  if (/(beauty|perfume|parfum|lip|serum|cleanser|skincare|makeup|home|living|hampers|voucher|gift|promo|discount|sale|anniv|available|all-product)/.test(haystack)) {
    return false;
  }

  return true;
}

function normalizeVariants(rawVariants: RawStorefrontVariant[]) {
  return rawVariants.map<CatalogVariant>((variant) => ({
    id: String(variant.id),
    title: variant.title,
    available: Boolean(variant.available),
    price: parseRupiah(variant.price) ?? 0,
    compareAtPrice: parseRupiah(variant.compare_at_price),
    sku: variant.sku,
    options: [variant.option1, variant.option2, variant.option3].filter(
      (value): value is string => Boolean(value),
    ),
  }));
}

function inferSubcategory(raw: RawStorefrontProduct) {
  const typeTag = raw.tags.find((tag) => tag.toLowerCase().startsWith("type:"));
  if (typeTag) {
    return typeTag.slice(5).trim();
  }
  return raw.product_type || "Fashion";
}

function normalizeBasicProduct(
  raw: RawStorefrontProduct,
  newestRank: number,
  overrideCollections?: {
    handles: string[];
    titles: string[];
  },
) {
  const fallbackProduct = fallbackProductsBySlug.get(raw.handle);
  const images =
    raw.images
      .map((image) => normalizeRemoteImageUrl(image.src))
      .filter((image): image is string => Boolean(image))
      .map<CatalogImage>((image) => ({
        src: image,
        alt: raw.title,
      })) ?? [];
  const variants = normalizeVariants(raw.variants);
  const haystack = [raw.product_type, raw.title, raw.handle, ...raw.tags].join(" ").toLowerCase();
  const category = inferCategory(haystack);

  return {
    id: String(raw.id),
    slug: raw.handle,
    handle: raw.handle,
    title: raw.title,
    description: stripHtml(raw.body_html),
    vendor: raw.vendor,
    category,
    subcategory: inferSubcategory(raw),
    featured: newestRank < 16 || raw.tags.some((tag) => tag.toLowerCase() === "new arrivals"),
    available: variants.some((variant) => variant.available),
    price:
      variants.reduce((lowest, variant) => Math.min(lowest, variant.price), Number.MAX_SAFE_INTEGER) ||
      0,
    compareAtPrice: variants.find((variant) => variant.compareAtPrice)?.compareAtPrice ?? null,
    colors: extractColors(raw.tags),
    tags: raw.tags,
    images: images.length > 0 ? images : fallbackProduct?.images ?? [],
    featuredImage: images[0]?.src ?? fallbackProduct?.featuredImage ?? SITE_LOGO_URL,
    collectionHandles:
      overrideCollections?.handles ?? fallbackProduct?.collectionHandles ?? [],
    collectionTitles:
      overrideCollections?.titles ?? fallbackProduct?.collectionTitles ?? [],
    variants,
    newArrivalRank: newestRank,
  } satisfies CatalogProduct;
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

    if (char === "'" || char === "\"") {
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
  )}; SCASLShopifyProduct;`;

  return Function(script)() as RawProductHtml;
}

function extractGalleryImages(html: string, title: string) {
  const $ = load(html);
  const images: CatalogImage[] = [];
  const seen = new Set<string>();

  $("#Slider-Gallery-template--18358189031561__main img, .product__media-list img").each((_, element) => {
    const candidate =
      normalizeRemoteImageUrl($(element).attr("src")) ??
      normalizeRemoteImageUrl($(element).attr("data-src")) ??
      normalizeRemoteImageUrl($(element).attr("srcset")?.split(",")[0]);

    if (!candidate || seen.has(candidate)) return;

    seen.add(candidate);
    images.push({
      src: candidate,
      alt: title,
    });
  });

  return images;
}

function normalizeBannerImages(node: Cheerio<AnyNode>) {
  const images = node
    .find("img")
    .map((_, image) =>
      normalizeRemoteImageUrl(
        image.attribs?.src ?? image.attribs?.["data-src"] ?? "",
      ),
    )
    .get()
    .filter((image): image is string => Boolean(image));

  return {
    desktopImage: images[0] ?? SITE_LOGO_URL,
    mobileImage: images[2] ?? images[0] ?? SITE_LOGO_URL,
  };
}

function dedupeHandles(hrefs: string[]) {
  const handles: string[] = [];
  const seen = new Set<string>();

  hrefs.forEach((href) => {
    const match = href.match(/\/products\/([^/?#]+)/);
    const handle = match?.[1];
    if (!handle || seen.has(handle)) return;
    seen.add(handle);
    handles.push(handle);
  });

  return handles;
}

async function fetchAllProductsLive() {
  const rawProducts = await fetchPaginated<RawStorefrontProduct>("/products.json", "products");
  const filtered = rawProducts.filter(isFashionProduct);
  const sortedByNewest = [...filtered].sort((left, right) => {
    const leftDate = new Date(left.published_at ?? left.created_at ?? 0).getTime();
    const rightDate = new Date(right.published_at ?? right.created_at ?? 0).getTime();
    return rightDate - leftDate;
  });

  return sortedByNewest.map((product, index) => normalizeBasicProduct(product, index));
}

async function fetchCollectionsIndexLive() {
  const rawCollections = await fetchPaginated<RawStorefrontCollection>("/collections.json", "collections");
  const filtered = rawCollections.filter(isFashionCollection);

  return filtered
    .map<CatalogCollection>((collection) => {
      const fallbackCollection = fallbackCollectionsBySlug.get(collection.handle);
      return {
        slug: collection.handle,
        handle: collection.handle,
        title: collection.title,
        description:
          stripHtml(collection.description || "") ||
          fallbackCollection?.description ||
          `Discover ${collection.title.toLowerCase()} from Buttonscarves.`,
        productSlugs: fallbackCollection?.productSlugs ?? [],
        coverImage:
          normalizeRemoteImageUrl(collection.image?.src) ??
          fallbackCollection?.coverImage ??
          SITE_LOGO_URL,
        productsCount: collection.products_count,
      };
    })
    .sort(
      (left, right) =>
        (right.productsCount ?? 0) - (left.productsCount ?? 0) ||
        left.title.localeCompare(right.title),
    );
}

async function fetchHomepageLive(products: CatalogProduct[]) {
  const html = await fetchText("/");
  const $ = load(html);
  const sections = $(".shopify-section").toArray();
  const productMap = new Map(products.map((product) => [product.slug, product]));
  const featuredSections: HomepageFeaturedSection[] = [];
  let pendingBanner: HomepageBanner | null = null;
  let pendingTitle = "";
  let pendingAccentImage: string | null = null;

  sections.forEach((section) => {
    const node = $(section);
    const id = node.attr("id") ?? "";
    const headings = node
      .find("h1, h2, h3")
      .map((_, element) => $(element).text().trim())
      .get()
      .filter(Boolean);
    const links = node
      .find("a[href]")
      .map((_, element) => $(element).attr("href"))
      .get()
      .filter((href): href is string => Boolean(href) && href !== "#");

    if (id.includes("full_screen_video_banner")) {
      const bannerImages = normalizeBannerImages(node);
      pendingBanner = {
        href: links[0]?.startsWith("http") ? links[0] : `${LIVE_SITE_URL}${links[0] ?? "/"}`,
        desktopImage: bannerImages.desktopImage,
        mobileImage: bannerImages.mobileImage,
      };
      return;
    }

    if (id.includes("rich_text")) {
      pendingTitle = headings[0] ?? pendingTitle;
      pendingAccentImage =
        normalizeRemoteImageUrl(node.find("img").first().attr("src")) ?? pendingAccentImage;
      return;
    }

    if (id.includes("featured_collection")) {
      const handles = dedupeHandles(links);
      const productsForSection = handles
        .map((handle) => productMap.get(handle) ?? fallbackProductsBySlug.get(handle))
        .filter((product): product is CatalogProduct => Boolean(product))
        .slice(0, 4);

      if (productsForSection.length > 0) {
        featuredSections.push({
          title: pendingTitle || productsForSection[0]?.collectionTitles[0] || "Featured edit",
          href: pendingBanner?.href ?? `${LIVE_SITE_URL}/collections/buttonscarves-new-arrivals`,
          desktopImage: pendingBanner?.desktopImage ?? null,
          mobileImage: pendingBanner?.mobileImage ?? null,
          accentImage: pendingAccentImage,
          products: productsForSection,
        });
      }

      pendingBanner = null;
      pendingTitle = "";
      pendingAccentImage = null;
    }
  });

  const heroSection = sections.find((section) =>
    ($(section).attr("id") ?? "").includes("full_screen_video_banner"),
  );
  const categorySection = sections.find((section) =>
    ($(section).attr("id") ?? "").includes("custom_10_carousel") &&
    $(section).text().includes("Shop by Categories"),
  );
  const serviceSection = [...sections]
    .reverse()
    .find((section) =>
      ($(section).attr("id") ?? "").includes("custom_10_carousel") &&
      $(section).text().includes("Best-in-Class Materials"),
    );

  const categories =
    categorySection
      ? $(categorySection)
          .find("a[href]")
          .map((_, element) => {
            const node = $(element);
            const href = node.attr("href") ?? "";
            const title = node.text().trim();
            const image = normalizeRemoteImageUrl(node.find("img").first().attr("src"));

            if (!href.startsWith("/collections/") || !title || !image) {
              return null;
            }

            if (/beauty|home/i.test(href)) {
              return null;
            }

            return {
              title,
              href,
              image,
            } satisfies HomepageCategoryTile;
          })
          .get()
          .filter((item): item is HomepageCategoryTile => Boolean(item))
      : [];

  const serviceBadges =
    serviceSection
      ? $(serviceSection)
          .find("h1, h2, h3")
          .map((_, element) => $(element).text().trim())
          .get()
          .filter(Boolean)
      : [];

  return {
    logoUrl:
      normalizeRemoteImageUrl($("img.header__heading-logo").first().attr("src")) ?? SITE_LOGO_URL,
    hero: heroSection
      ? {
          href: `${LIVE_SITE_URL}${$(heroSection).find("a[href]").first().attr("href") ?? "/"}`,
          ...normalizeBannerImages($(heroSection)),
        }
      : null,
    categories: categories.slice(0, 6),
    featuredSections: featuredSections.slice(0, 4),
    serviceBadges,
  } satisfies HomepageData;
}

function buildFallbackHomepageData(catalog: CatalogData): HomepageData {
  const collections = catalog.collections;
  const products = catalog.products;
  const firstCollection = collections[0];
  const categoryCollections = [
    "bs-hijab-scarf",
    "bs-bag",
    "buttonscarves-apparel",
    "buttonscarves-footwear",
    "buttonscarves-accessories",
    "bs-prayer-robe",
  ]
    .map((slug) => collections.find((collection) => collection.slug === slug))
    .filter((collection): collection is CatalogCollection => Boolean(collection));

  return {
    logoUrl: SITE_LOGO_URL,
    hero: firstCollection
      ? {
          href: `${LIVE_SITE_URL}/collections/${firstCollection.slug}`,
          desktopImage: firstCollection.coverImage,
          mobileImage: firstCollection.coverImage,
        }
      : null,
    categories: categoryCollections.map((collection) => ({
      title: collection.title,
      href: `/collections/${collection.slug}`,
      image: collection.coverImage,
    })),
    featuredSections: [
      {
        title: "New Arrival",
        href: `${LIVE_SITE_URL}/collections/buttonscarves-new-arrivals`,
        desktopImage: firstCollection?.coverImage ?? SITE_LOGO_URL,
        mobileImage: firstCollection?.coverImage ?? SITE_LOGO_URL,
        accentImage: null,
        products: products.slice(0, 4),
      },
    ],
    serviceBadges: ["Best-in-Class Materials", "Loyalty Point Rewards", "Worldwide Shipping"],
  };
}

const loadCatalogCore = unstable_cache(
  async () => {
    const products = await fetchAllProductsLive();
    const collections = await fetchCollectionsIndexLive();

    const catalog: CatalogData = {
      generatedAt: new Date().toISOString(),
      sourceRoot: LIVE_SITE_URL,
      stats: {
        productCount: products.length,
        collectionCount: collections.length,
        categoryCount: CATEGORY_LABELS.filter((category) =>
          products.some((product) => product.category === category),
        ).length,
      },
      products,
      collections,
    };

    lastGoodCatalog = catalog;
    return catalog;
  },
  ["buttonscarves-live-catalog"],
  { revalidate: REVALIDATE_SECONDS },
);

export async function getLiveCatalogData() {
  try {
    return await loadCatalogCore();
  } catch {
    return lastGoodCatalog ?? fallbackCatalog;
  }
}

const loadHomepageCore = unstable_cache(
  async () => {
    const catalog = await getLiveCatalogData();
    const homepage = await fetchHomepageLive(catalog.products);
    lastGoodHomepageData = homepage;
    return homepage;
  },
  ["buttonscarves-homepage"],
  { revalidate: REVALIDATE_SECONDS },
);

export async function getLiveHomepageData() {
  try {
    return await loadHomepageCore();
  } catch {
    const catalog = await getLiveCatalogData();
    return lastGoodHomepageData ?? buildFallbackHomepageData(catalog);
  }
}

export const getLiveCollectionProducts = unstable_cache(
  async (slug: string) => {
    const response = await fetchJson<{ products: RawStorefrontProduct[] }>(
      `/collections/${slug}/products.json?limit=${FETCH_LIMIT}`,
    );
    const collection = (await getLiveCatalogData()).collections.find((item) => item.slug === slug);
    const products = response.products
      .filter(isFashionProduct)
      .map((product, index) =>
        normalizeBasicProduct(product, index, {
          handles: [slug],
          titles: collection ? [collection.title] : [],
        }),
      );

    lastGoodCollectionProducts.set(slug, products);
    return products;
  },
  ["buttonscarves-collection-products"],
  { revalidate: REVALIDATE_SECONDS },
);

export const getLiveProductDetail = unstable_cache(
  async (slug: string) => {
    const html = await fetchText(`/products/${slug}`);
    const raw = extractShopifyObject(html);
    const catalog = await getLiveCatalogData();
    const basic =
      catalog.products.find((product) => product.slug === slug) ??
      fallbackProductsBySlug.get(slug);
    const galleryImages = extractGalleryImages(html, raw.title);
    const variants = raw.variants.map<CatalogVariant>((variant) => ({
      id: String(variant.id),
      title: variant.title,
      available: Boolean(variant.available),
      price: Math.round(variant.price / 100),
      compareAtPrice: variant.compare_at_price ? Math.round(variant.compare_at_price / 100) : null,
      sku: variant.sku,
      options: variant.options ?? [],
    }));
    const collectionHandles = raw.collections.map((collection) => collection.handle);
    const collectionTitles = raw.collections.map((collection) => collection.title);
    const haystack = [basic?.category ?? "", raw.title, slug, ...raw.tags].join(" ").toLowerCase();
    const product: CatalogProduct = {
      id: String(raw.id),
      slug,
      handle: slug,
      title: raw.title,
      description: basic?.description ?? "",
      vendor: raw.vendor,
      category: basic?.category ?? inferCategory(haystack),
      subcategory: basic?.subcategory ?? basic?.category ?? "Fashion",
      featured: basic?.featured ?? false,
      available: variants.some((variant) => variant.available),
      price:
        variants.reduce((lowest, variant) => Math.min(lowest, variant.price), Number.MAX_SAFE_INTEGER) ||
        basic?.price ||
        0,
      compareAtPrice: variants.find((variant) => variant.compareAtPrice)?.compareAtPrice ?? null,
      colors: extractColors(raw.tags),
      tags: raw.tags,
      images: galleryImages.length > 0 ? galleryImages : basic?.images ?? [],
      featuredImage: galleryImages[0]?.src ?? basic?.featuredImage ?? SITE_LOGO_URL,
      collectionHandles,
      collectionTitles,
      variants,
      newArrivalRank: basic?.newArrivalRank ?? null,
    };

    lastGoodProductMap.set(slug, product);
    return product;
  },
  ["buttonscarves-product-detail"],
  { revalidate: REVALIDATE_SECONDS },
);
