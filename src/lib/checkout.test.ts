import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCheckoutItems } from "@/lib/checkout";
import type { CheckoutPayload } from "@/types/catalog";

test("checkout normalization recalculates totals from catalog data", async () => {
  const payload: CheckoutPayload = {
    email: "guest@example.com",
    firstName: "Rani",
    lastName: "Alya",
    phone: "081234567890",
    addressLine1: "Jl. Melati No. 7",
    city: "Makassar",
    province: "Sulawesi Selatan",
    postalCode: "90111",
    shippingMethod: "standard_delivery",
    paymentMethod: "cod",
    items: [
      {
        slug: "bs-alexandra-gala",
        quantity: 2,
      },
    ],
  };

  const normalized = await normalizeCheckoutItems(payload);

  assert.equal(normalized.items.length, 1);
  assert.equal(normalized.items[0].productSlug, "bs-alexandra-gala");
  assert.equal(normalized.items[0].unitPrice, 495000);
  assert.equal(normalized.items[0].subtotal, 990000);
  assert.equal(normalized.subtotal, 990000);
  assert.equal(normalized.shippingCost, 25000);
  assert.equal(normalized.total, 1015000);
});
