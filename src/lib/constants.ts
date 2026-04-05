import type { PaymentMethod, ProductCategory, ShippingMethod } from "@/types/catalog";

export const SITE_NAME = "Buttonscarves";
export const SITE_DESCRIPTION =
  "Buttonscarves official storefront with live product sourcing and local guest checkout.";

export const LIVE_SITE_URL = "https://www.buttonscarves.com";
export const SITE_LOGO_URL =
  "https://www.buttonscarves.com/cdn/shop/files/BS_Logo_10th_Anniv_Black_v4.webp?v=1774958084";

export const DEFAULT_SOURCE_ROOT =
  process.env.BUTTONSCARVES_SOURCE_DIR ??
  "E:\\cloning website\\buttonscarves\\www.buttonscarves.com";

export const DEFAULT_SHIPPING_COST = 25_000;

export const CATALOG_PUBLIC_IMAGE_DIR = "/catalog/products";

export const NAV_LINKS = [
  { href: "/collections/buttonscarves-new-arrivals", label: "New Arrivals" },
  { href: "/collections/bs-hijab-scarf", label: "Scarves" },
  { href: "/collections/bs-bag", label: "Bags" },
  { href: "/collections/buttonscarves-apparel", label: "Apparel" },
  { href: "/collections/buttonscarves-accessories", label: "Accessories" },
  { href: "/collections/bs-prayer-robe", label: "Prayer Robe" },
  { href: "/collections/buttonscarves-footwear", label: "Footwear" },
  { href: "/collections", label: "Collections" },
  { href: "/search", label: "Search" },
];

export const CATEGORY_LABELS: ProductCategory[] = [
  "Scarves",
  "Bags",
  "Footwear",
  "Apparel",
  "Accessories",
  "Prayer",
  "Lifestyle",
];

export const SHIPPING_METHODS: {
  value: ShippingMethod;
  label: string;
  description: string;
  price: number;
}[] = [
  {
    value: "standard_delivery",
    label: "Standard Delivery",
    description: "Flat rate shipping across Indonesia.",
    price: DEFAULT_SHIPPING_COST,
  },
];

export const PAYMENT_METHODS: {
  value: PaymentMethod;
  label: string;
  description: string;
}[] = [
  {
    value: "cod",
    label: "Cash on Delivery",
    description: "Pay when your order arrives.",
  },
  {
    value: "manual_transfer",
    label: "Manual Transfer",
    description: "Place the order now and confirm transfer with the store team.",
  },
];
