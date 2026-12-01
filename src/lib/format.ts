const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export const formatPrice = (value: number) => currency.format(value);

export const formatDate = (timestamp: number) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(timestamp);

/** Two-digit index used across the UI ("01", "02"...). */
export const pad2 = (n: number) => String(n).padStart(2, "0");
