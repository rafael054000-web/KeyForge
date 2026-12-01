import { BuildImage } from "@/components/ui/BuildImage";
import { formatPrice } from "@/lib/format";
import type { CartItem } from "@/types/commerce";

interface OrderSummaryProps {
  items: CartItem[];
  subtotal: number;
  shipping: number | null;
}

export function OrderSummary({ items, subtotal, shipping }: OrderSummaryProps) {
  return (
    <aside className="rounded-xl border border-line bg-surface/60 p-6 lg:sticky lg:top-24">
      <h2 className="text-[15px] font-normal">Order summary</h2>
      <ul className="mt-5 space-y-4">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-4">
            <BuildImage config={item.config} alt={item.name} className="h-16 w-24 shrink-0 rounded-lg bg-stage" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm">{item.name}</p>
              <p className="text-xs text-ink-3">Qty {item.quantity}</p>
            </div>
            <span className="font-mono text-sm">{formatPrice(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-6 space-y-2 border-t border-line pt-5 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink-3">Subtotal</dt>
          <dd className="font-mono">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-3">Shipping</dt>
          <dd className="font-mono">{shipping === null ? "—" : shipping === 0 ? "Free" : formatPrice(shipping)}</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-3 text-base">
          <dt>Total</dt>
          <dd className="font-mono">{formatPrice(subtotal + (shipping ?? 0))}</dd>
        </div>
      </dl>
    </aside>
  );
}
