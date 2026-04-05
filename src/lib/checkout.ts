import { z } from "zod";
import { DEFAULT_SHIPPING_COST } from "@/lib/constants";
import { getProductBySlug } from "@/lib/catalog";
import type { CheckoutPayload, OrderItemSummary } from "@/types/catalog";

export const checkoutSchema = z.object({
  email: z.email(),
  firstName: z.string().trim().min(2),
  lastName: z.string().trim().min(2),
  phone: z.string().trim().min(8),
  addressLine1: z.string().trim().min(5),
  addressLine2: z.string().trim().optional(),
  city: z.string().trim().min(2),
  province: z.string().trim().min(2),
  postalCode: z.string().trim().min(4),
  notes: z.string().trim().max(500).optional(),
  shippingMethod: z.enum(["standard_delivery"]),
  paymentMethod: z.enum(["cod", "manual_transfer"]),
  items: z
    .array(
      z.object({
        slug: z.string().trim().min(1),
        variantId: z.string().trim().optional().nullable(),
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1),
});

export async function normalizeCheckoutItems(payload: CheckoutPayload) {
  const items: OrderItemSummary[] = [];

  for (const item of payload.items) {
    const product = await getProductBySlug(item.slug);
    if (!product) {
      throw new Error(`Product ${item.slug} not found.`);
    }

    const variant =
      product.variants.find((candidate) => candidate.id === item.variantId) ?? product.variants[0];

    if (!variant) {
      throw new Error(`Variant missing for ${product.slug}.`);
    }

    if (!product.available || !variant.available) {
      throw new Error(`${product.title} is currently sold out.`);
    }

    items.push({
      productSlug: product.slug,
      productName: product.title,
      category: product.category,
      image: product.featuredImage,
      variantId: variant.id,
      variantName: variant.title === "Default Title" ? null : variant.title,
      quantity: item.quantity,
      unitPrice: variant.price,
      subtotal: variant.price * item.quantity,
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const shippingCost = DEFAULT_SHIPPING_COST;

  return {
    items,
    subtotal,
    shippingCost,
    total: subtotal + shippingCost,
  };
}

export function createOrderNumber() {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:TZ.]/g, "")
    .slice(0, 12);
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `PA-${stamp}-${random}`;
}
