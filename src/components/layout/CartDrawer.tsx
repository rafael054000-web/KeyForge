"use client";

import { Minus, Plus, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect } from "react";
import { BuildImage } from "@/components/ui/BuildImage";
import { buttonStyles } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { getOption } from "@/lib/parts";
import { useHydrated } from "@/lib/use-hydrated";
import { cartSubtotal, useCartStore } from "@/store/cart-store";

export function CartDrawer() {
  const hydrated = useHydrated();
  const { items, isOpen, close, remove, setQuantity } = useCartStore();
  const open = hydrated && isOpen;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-ink/20 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
          <motion.aside
            role="dialog"
            aria-label="Cart"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col border-l border-line bg-paper"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", ease: [0.22, 1, 0.36, 1], duration: 0.45 }}
          >
            <header className="flex h-14 items-center justify-between border-b border-line px-5">
              <h2 className="text-[15px] font-normal">Your cart</h2>
              <button type="button" onClick={close} className={buttonStyles({ variant: "ghost", size: "sm" })} aria-label="Close cart">
                <X size={16} strokeWidth={1.25} />
              </button>
            </header>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <p className="text-2xl font-extralight">Nothing here yet</p>
                <p className="text-sm text-ink-3">Start with a ready-made build or configure your own, layer by layer.</p>
                <Link href="/configure/" onClick={close} className={buttonStyles({ variant: "primary" })}>
                  Open configurator
                </Link>
              </div>
            ) : (
              <>
                <motion.div
                  key={items[items.length - 1].id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="border-b border-line px-5 py-5"
                >
                  <BuildImage
                    config={items[items.length - 1].config}
                    alt={items[items.length - 1].name}
                    className="aspect-[16/9] w-full rounded-xl bg-stage"
                  />
                  <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3">Latest in your cart</p>
                  <p className="text-lg font-light tracking-tight">{items[items.length - 1].name}</p>
                </motion.div>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
                  {items.map((item) => (
                    <li key={item.id} className="flex gap-4 py-5">
                      <BuildImage config={item.config} alt={item.name} className="h-20 w-28 shrink-0 rounded-lg bg-stage" />
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[15px] font-normal">{item.name}</p>
                          <p className="font-mono text-sm">{formatPrice(item.price * item.quantity)}</p>
                        </div>
                        <p className="truncate text-xs text-ink-3">
                          {getOption(item.config, "switches").name} · {getOption(item.config, "plate").name} plate ·{" "}
                          {getOption(item.config, "keycaps").name}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center rounded-md border border-line">
                            <button type="button" className="p-1.5 text-ink-2 hover:text-ink" onClick={() => setQuantity(item.id, item.quantity - 1)} aria-label="Decrease quantity">
                              <Minus size={13} strokeWidth={1.25} />
                            </button>
                            <span className="w-6 text-center font-mono text-xs">{item.quantity}</span>
                            <button type="button" className="p-1.5 text-ink-2 hover:text-ink" onClick={() => setQuantity(item.id, item.quantity + 1)} aria-label="Increase quantity">
                              <Plus size={13} strokeWidth={1.25} />
                            </button>
                          </div>
                          <button type="button" onClick={() => remove(item.id)} className="text-ink-3 hover:text-danger" aria-label={`Remove ${item.name}`}>
                            <Trash2 size={15} strokeWidth={1.25} />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <footer className="space-y-4 border-t border-line p-5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm text-ink-2">Subtotal</span>
                    <span className="font-mono text-lg">{formatPrice(cartSubtotal(items))}</span>
                  </div>
                  <p className="text-xs text-ink-3">Shipping and taxes calculated at checkout.</p>
                  <Link href="/checkout/" onClick={close} className={buttonStyles({ variant: "primary", size: "lg", className: "w-full" })}>
                    Checkout
                  </Link>
                </footer>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
