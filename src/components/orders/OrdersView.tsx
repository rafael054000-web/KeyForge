"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BuildImage } from "@/components/ui/BuildImage";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { DELIVERY_METHODS } from "@/data/checkout";
import { cn } from "@/lib/cn";
import { formatDate, formatPrice } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";
import { useOrderStore } from "@/store/order-store";
import { OrderTimeline } from "./OrderTimeline";

export function OrdersView() {
  const hydrated = useHydrated();
  const orders = useOrderStore((s) => s.orders);
  const params = useSearchParams();
  const highlightId = params.get("id");

  if (!hydrated) return <Container className="min-h-[60vh]" />;

  if (orders.length === 0) {
    return (
      <Container className="flex min-h-[60vh] flex-col items-start justify-center gap-5">
        <Eyebrow>Orders</Eyebrow>
        <h1 className="text-5xl font-extralight tracking-tight">No orders yet</h1>
        <p className="text-ink-3">Orders you place in this demo are saved in your browser.</p>
        <Link href="/configure/" className={buttonStyles()}>Configure a keyboard</Link>
      </Container>
    );
  }

  const active = orders.find((o) => o.id === highlightId) ?? orders[0];
  const justPlaced = active.id === highlightId;

  return (
    <Container className="pt-12">
      <Eyebrow className={justPlaced ? "text-accent-strong" : undefined}>{justPlaced ? "Order confirmed" : "Orders"}</Eyebrow>
      <h1 className="mt-3 text-[clamp(36px,4.5vw,60px)] font-extralight leading-none tracking-[-0.03em]">
        {justPlaced ? "Thank you — it's being built." : "Your orders"}
      </h1>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <section className="rounded-xl border border-line bg-surface/60 p-6 md:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-line pb-5">
            <div>
              <p className="font-mono text-lg">{active.id}</p>
              <p className="text-sm text-ink-3">Placed {formatDate(active.createdAt)}</p>
            </div>
            <p className="font-mono text-lg">{formatPrice(active.total)}</p>
          </div>
          <BuildImage
            config={active.items[0].config}
            variant={justPlaced ? "exploded" : "assembled"}
            alt={active.items[0].name}
            className="mt-6 aspect-[16/9] w-full rounded-lg bg-stage"
          />
          <div className="grid gap-10 pt-6 md:grid-cols-2">
            <div>
              <h2 className="mb-5 text-sm text-ink-3">Status</h2>
              <OrderTimeline createdAt={active.createdAt} />
            </div>
            <div className="space-y-6">
              <div>
                <h2 className="mb-3 text-sm text-ink-3">Items</h2>
                <ul className="space-y-3">
                  {active.items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3">
                      <BuildImage config={item.config} alt={item.name} className="h-14 w-20 shrink-0 rounded-md bg-stage" />
                      <span className="flex-1 text-sm">
                        {item.name} <span className="text-ink-3">× {item.quantity}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="text-sm">
                <h2 className="mb-2 text-ink-3">Shipping to</h2>
                <p>{active.shipping.fullName}</p>
                <p className="text-ink-2">
                  {active.shipping.address}, {active.shipping.city} {active.shipping.postalCode}
                </p>
                <p className="text-ink-2">{active.shipping.country}</p>
                <p className="mt-2 text-ink-3">
                  {DELIVERY_METHODS.find((d) => d.id === active.delivery)?.label} · card ending {active.cardLast4}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-sm text-ink-3">Order history</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {orders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/orders/?id=${order.id}`}
                  scroll={false}
                  className={cn("flex items-center justify-between py-4 text-sm transition-colors hover:text-ink", order.id === active.id ? "text-ink" : "text-ink-2")}
                >
                  <span className="font-mono">{order.id}</span>
                  <span className="text-ink-3">{formatDate(order.createdAt)}</span>
                  <span className="font-mono">{formatPrice(order.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Container>
  );
}
