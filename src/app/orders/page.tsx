import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdersView } from "@/components/orders/OrdersView";

export const metadata: Metadata = { title: "Orders", robots: { index: false } };

export default function OrdersPage() {
  return (
    <Suspense>
      <OrdersView />
    </Suspense>
  );
}
