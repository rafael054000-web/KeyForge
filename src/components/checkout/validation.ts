import type { ShippingDetails } from "@/types/commerce";

export interface CardDetails {
  name: string;
  number: string;
  expiry: string;
  cvc: string;
}

export type Errors<T> = Partial<Record<keyof T, string>>;

export function validateShipping(s: ShippingDetails): Errors<ShippingDetails> {
  const e: Errors<ShippingDetails> = {};
  if (s.fullName.trim().length < 2) e.fullName = "Enter your full name";
  if (!/^\S+@\S+\.\S+$/.test(s.email)) e.email = "Enter a valid email";
  if (s.address.trim().length < 4) e.address = "Enter a street address";
  if (s.city.trim().length < 2) e.city = "Enter a city";
  if (s.postalCode.trim().length < 3) e.postalCode = "Enter a postal code";
  if (!s.country) e.country = "Choose a country";
  return e;
}

export function validateCard(c: CardDetails): Errors<CardDetails> {
  const e: Errors<CardDetails> = {};
  if (c.name.trim().length < 2) e.name = "Enter the name on the card";
  if (c.number.replace(/\s/g, "").length !== 16) e.number = "Card number must have 16 digits";
  const [mm, yy] = c.expiry.split("/").map(Number);
  if (!mm || mm > 12 || yy === undefined || Number.isNaN(yy)) e.expiry = "Use MM/YY";
  if (!/^\d{3,4}$/.test(c.cvc)) e.cvc = "3 or 4 digits";
  return e;
}

export const formatCardNumber = (v: string) =>
  v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");

export const formatExpiry = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

export const isEmpty = (errors: object) => Object.keys(errors).length === 0;
