import type { KeyboardConfig } from "./keyboard";

export interface Build {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  config: KeyboardConfig;
  highlights: string[];
}

export interface CartItem {
  id: string;
  name: string;
  /** Preset slug the item came from, if any. */
  slug?: string;
  config: KeyboardConfig;
  price: number;
  quantity: number;
}

export interface ShippingDetails {
  fullName: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

export type DeliveryMethodId = "standard" | "express";

export interface DeliveryMethod {
  id: DeliveryMethodId;
  label: string;
  eta: string;
  price: number;
}

export interface Order {
  id: string;
  createdAt: number;
  items: CartItem[];
  shipping: ShippingDetails;
  delivery: DeliveryMethodId;
  subtotal: number;
  shippingCost: number;
  total: number;
  /** Last 4 digits of the simulated card. */
  cardLast4: string;
}
