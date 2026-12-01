"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types/commerce";

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  add: (item: Omit<CartItem, "id" | "quantity">) => void;
  remove: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
}

const sameBuild = (a: Omit<CartItem, "id" | "quantity">, b: CartItem) =>
  a.name === b.name && JSON.stringify(a.config) === JSON.stringify(b.config);

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      isOpen: false,
      add: (item) =>
        set((s) => {
          const existing = s.items.find((i) => sameBuild(item, i));
          const items = existing
            ? s.items.map((i) => (i === existing ? { ...i, quantity: Math.min(i.quantity + 1, 5) } : i))
            : [...s.items, { ...item, id: crypto.randomUUID(), quantity: 1 }];
          return { items, isOpen: true };
        }),
      remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      setQuantity: (id, quantity) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, quantity: Math.min(Math.max(quantity, 1), 5) } : i)),
        })),
      clear: () => set({ items: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    { name: "keyforge:cart", version: 1, partialize: (s) => ({ items: s.items }) },
  ),
);

export const cartSubtotal = (items: CartItem[]) => items.reduce((sum, i) => sum + i.price * i.quantity, 0);
export const cartCount = (items: CartItem[]) => items.reduce((sum, i) => sum + i.quantity, 0);
