export type ProductCategory =
  | "Scarves"
  | "Bags"
  | "Footwear"
  | "Apparel"
  | "Accessories"
  | "Prayer"
  | "Lifestyle";

export type ProductSort = "featured" | "newest" | "price-asc" | "price-desc";

export type AvailabilityFilter = "all" | "in-stock" | "sold-out";

export type PaymentMethod = "cod" | "manual_transfer";

export type ShippingMethod = "standard_delivery";

export interface CatalogImage {
  src: string;
  alt: string;
}

export interface CatalogVariant {
  id: string;
  title: string;
  available: boolean;
  price: number;
  compareAtPrice: number | null;
  sku: string | null;
  options: string[];
}

export interface CatalogProduct {
  id: string;
  slug: string;
  handle: string;
  title: string;
  description: string;
  vendor: string;
  category: ProductCategory;
  subcategory: string;
  featured: boolean;
  available: boolean;
  price: number;
  compareAtPrice: number | null;
  colors: string[];
  tags: string[];
  images: CatalogImage[];
  featuredImage: string;
  collectionHandles: string[];
  collectionTitles: string[];
  variants: CatalogVariant[];
  newArrivalRank: number | null;
}

export interface CatalogCollection {
  slug: string;
  handle: string;
  title: string;
  description: string;
  productSlugs: string[];
  coverImage: string;
  productsCount?: number;
}

export interface CatalogStats {
  productCount: number;
  collectionCount: number;
  categoryCount: number;
}

export interface CatalogData {
  generatedAt: string;
  sourceRoot: string;
  stats: CatalogStats;
  products: CatalogProduct[];
  collections: CatalogCollection[];
}

export interface CatalogFilterInput {
  collection?: string;
  category?: string;
  colors?: string[];
  minPrice?: number;
  maxPrice?: number;
  availability?: AvailabilityFilter;
  sort?: ProductSort;
  q?: string;
}

export interface CartItemInput {
  slug: string;
  quantity: number;
  variantId?: string | null;
}

export interface CheckoutPayload {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  province: string;
  postalCode: string;
  notes?: string;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  items: CartItemInput[];
}

export interface OrderItemSummary {
  productSlug: string;
  productName: string;
  category: string;
  image: string;
  variantId: string | null;
  variantName: string | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderSummary {
  orderNumber: string;
  customerFirst: string;
  customerLast: string;
  customerEmail: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  province: string;
  postalCode: string;
  notes: string | null;
  shippingMethod: string;
  paymentMethod: string;
  subtotal: number;
  shippingCost: number;
  total: number;
  currency: string;
  orderStatus: string;
  paymentStatus: string;
  createdAt: string;
  items: OrderItemSummary[];
}
