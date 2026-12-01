import type { DeliveryMethod } from "@/types/commerce";

export const DELIVERY_METHODS: DeliveryMethod[] = [
  { id: "standard", label: "Standard", eta: "5–7 business days", price: 0 },
  { id: "express", label: "Express", eta: "2–3 business days", price: 24 },
];

/** Simulated fulfilment stages. Each one unlocks after `STAGE_INTERVAL_MS`. */
export const ORDER_STAGES = [
  { id: "placed", label: "Order placed", detail: "We received your order." },
  { id: "assembling", label: "Assembling", detail: "Your build is being put together by hand." },
  { id: "testing", label: "Sound tested", detail: "Every switch checked, sound profile recorded." },
  { id: "shipped", label: "Shipped", detail: "On its way in a padded case." },
  { id: "delivered", label: "Delivered", detail: "Enjoy typing." },
] as const;

export const STAGE_INTERVAL_MS = 20_000;
