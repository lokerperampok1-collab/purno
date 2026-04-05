"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_SHIPPING_COST, PAYMENT_METHODS } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/stores/cart-store";
import type {
  CatalogProduct,
  CatalogVariant,
  CartItemInput,
  PaymentMethod,
} from "@/types/catalog";

interface ResolvedCheckoutItem {
  item: CartItemInput;
  product: CatalogProduct;
  variant: CatalogVariant;
  subtotal: number;
}

export function CheckoutForm({ products }: { products: CatalogProduct[] }) {
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const clear = useCartStore((state) => state.clear);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const productMap = useMemo(
    () => new Map(products.map((product) => [product.slug, product])),
    [products],
  );

  const resolvedItems = useMemo(
    () =>
      items
        .map((item) => {
          const product = productMap.get(item.slug);
          if (!product) return null;
          const variant =
            product.variants.find((candidate) => candidate.id === item.variantId) ?? product.variants[0];
          if (!variant) return null;
          return { item, product, variant, subtotal: variant.price * item.quantity };
        })
        .filter((entry): entry is ResolvedCheckoutItem => Boolean(entry)),
    [items, productMap],
  );

  const subtotal = resolvedItems.reduce((sum, entry) => sum + entry.subtotal, 0);
  const total = subtotal + (resolvedItems.length > 0 ? DEFAULT_SHIPPING_COST : 0);

  if (resolvedItems.length === 0) {
    return (
      <div className="glass-panel border-black/8 p-10 text-center">
        <p className="eyebrow">Checkout</p>
        <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-ink">Your bag is empty.</h2>
      </div>
    );
  }

  return (
    <form
      className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        const formData = new FormData(event.currentTarget);
        const payload = {
          email: String(formData.get("email") ?? ""),
          firstName: String(formData.get("firstName") ?? ""),
          lastName: String(formData.get("lastName") ?? ""),
          phone: String(formData.get("phone") ?? ""),
          addressLine1: String(formData.get("addressLine1") ?? ""),
          addressLine2: String(formData.get("addressLine2") ?? ""),
          city: String(formData.get("city") ?? ""),
          province: String(formData.get("province") ?? ""),
          postalCode: String(formData.get("postalCode") ?? ""),
          notes: String(formData.get("notes") ?? ""),
          shippingMethod: "standard_delivery",
          paymentMethod,
          items: items.map((item) => ({
            slug: item.slug,
            quantity: item.quantity,
            variantId: item.variantId ?? null,
          })),
        };

        startTransition(async () => {
          const response = await fetch("/api/checkout", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          });

          const result = await response.json();

          if (!response.ok) {
            setError(result.error ?? "Checkout failed.");
            return;
          }

          clear();
          router.push(`/order/success/${result.orderNumber}`);
        });
      }}
    >
      <div className="space-y-6">
        <section className="glass-panel border-black/8 p-6">
          <p className="eyebrow">Customer</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <input className="field" name="firstName" placeholder="First name" required />
            <input className="field" name="lastName" placeholder="Last name" required />
            <input className="field sm:col-span-2" name="email" placeholder="Email address" type="email" required />
            <input className="field sm:col-span-2" name="phone" placeholder="Phone number" required />
          </div>
        </section>

        <section className="glass-panel border-black/8 p-6">
          <p className="eyebrow">Address</p>
          <div className="mt-5 grid gap-4">
            <input className="field" name="addressLine1" placeholder="Address line 1" required />
            <input className="field" name="addressLine2" placeholder="Address line 2 (optional)" />
            <div className="grid gap-4 sm:grid-cols-3">
              <input className="field" name="city" placeholder="City" required />
              <input className="field" name="province" placeholder="Province" required />
              <input className="field" name="postalCode" placeholder="Postal code" required />
            </div>
            <textarea className="field min-h-28" name="notes" placeholder="Delivery note (optional)" />
          </div>
        </section>

        <section className="glass-panel border-black/8 p-6">
          <p className="eyebrow">Payment</p>
          <div className="mt-5 grid gap-3">
            {PAYMENT_METHODS.map((method) => (
              <label
                key={method.value}
                className={`border px-4 py-4 transition ${
                  paymentMethod === method.value ? "border-black bg-white" : "border-black/8 bg-white"
                }`}
              >
                <input
                  className="mr-3"
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === method.value}
                  onChange={() => setPaymentMethod(method.value)}
                />
                <span className="font-semibold text-ink">{method.label}</span>
                <span className="mt-1 block text-sm text-muted">{method.description}</span>
              </label>
            ))}
          </div>
          {error ? <p className="mt-4 text-sm text-red-700">{error}</p> : null}
        </section>
      </div>

      <aside className="glass-panel h-fit space-y-5 border-black/8 p-6">
        <div>
          <p className="eyebrow">Order summary</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-ink">Review order</h2>
        </div>
        <div className="space-y-4">
          {resolvedItems.map(({ item, product, variant, subtotal }) => (
            <div key={`${item.slug}:${item.variantId ?? "default"}`} className="flex gap-4 border border-black/8 bg-white p-4">
              <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden bg-[#f4f4f4]">
                <Image src={product.featuredImage} alt={product.title} fill sizes="120px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{product.title}</p>
                <p className="mt-1 text-sm text-muted">
                  {variant.title === "Default Title" ? "Default variant" : variant.title}
                </p>
                <p className="mt-1 text-sm text-muted">Qty {item.quantity}</p>
                <p className="mt-2 text-sm font-semibold text-ink">{formatCurrency(subtotal)}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-3 border-t border-black/8 pt-4 text-sm">
          <div className="flex justify-between text-muted">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Shipping</span>
            <span>{formatCurrency(DEFAULT_SHIPPING_COST)}</span>
          </div>
          <div className="flex justify-between text-base font-semibold text-ink">
            <span>Total</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex w-full justify-center rounded-full border border-black bg-black px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-white hover:text-black disabled:cursor-wait disabled:opacity-70"
        >
          {isPending ? "Placing order..." : "Place order"}
        </button>
      </aside>
    </form>
  );
}
