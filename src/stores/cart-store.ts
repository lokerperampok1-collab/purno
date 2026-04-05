"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemInput } from "@/types/catalog";

interface CartState {
  items: CartItemInput[];
  addItem: (item: CartItemInput) => void;
  setQuantity: (slug: string, quantity: number, variantId?: string | null) => void;
  removeItem: (slug: string, variantId?: string | null) => void;
  clear: () => void;
}

function isSameItem(left: CartItemInput, right: CartItemInput) {
  return left.slug === right.slug && (left.variantId ?? null) === (right.variantId ?? null);
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((entry) => isSameItem(entry, item));
          if (existing) {
            return {
              items: state.items.map((entry) =>
                isSameItem(entry, item)
                  ? { ...entry, quantity: Math.min(entry.quantity + item.quantity, 10) }
                  : entry,
              ),
            };
          }

          return {
            items: [...state.items, item],
          };
        }),
      setQuantity: (slug, quantity, variantId) =>
        set((state) => ({
          items: state.items
            .map((entry) =>
              isSameItem(entry, { slug, quantity, variantId })
                ? { ...entry, quantity: Math.max(1, Math.min(quantity, 10)) }
                : entry,
            )
            .filter((entry) => entry.quantity > 0),
        })),
      removeItem: (slug, variantId) =>
        set((state) => ({
          items: state.items.filter(
            (entry) => !isSameItem(entry, { slug, quantity: entry.quantity, variantId }),
          ),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "purno-cart",
    },
  ),
);
