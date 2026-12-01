"use client";

import { ArrowLeft, Lock } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Field } from "@/components/ui/Field";
import { DELIVERY_METHODS } from "@/data/checkout";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { useHydrated } from "@/lib/use-hydrated";
import { cartSubtotal, useCartStore } from "@/store/cart-store";
import { useOrderStore } from "@/store/order-store";
import type { DeliveryMethodId, Order, ShippingDetails } from "@/types/commerce";
import { OrderSummary } from "./OrderSummary";
import { StepIndicator } from "./StepIndicator";
import {
  formatCardNumber,
  formatExpiry,
  isEmpty,
  validateCard,
  validateShipping,
  type CardDetails,
  type Errors,
} from "./validation";

const STEPS = ["Shipping", "Delivery", "Payment", "Review"];
const COUNTRIES = ["United States", "Canada", "United Kingdom", "Germany", "Brazil", "Japan", "Australia"];

const EMPTY_SHIPPING: ShippingDetails = { fullName: "", email: "", address: "", city: "", postalCode: "", country: "United States" };
const EMPTY_CARD: CardDetails = { name: "", number: "", expiry: "", cvc: "" };

const newOrderId = () => `KF-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

export function CheckoutFlow() {
  const router = useRouter();
  const hydrated = useHydrated();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clear);
  const addOrder = useOrderStore((s) => s.addOrder);

  const [step, setStep] = useState(0);
  const [shipping, setShipping] = useState(EMPTY_SHIPPING);
  const [shippingErrors, setShippingErrors] = useState<Errors<ShippingDetails>>({});
  const [delivery, setDelivery] = useState<DeliveryMethodId>("standard");
  const [card, setCard] = useState(EMPTY_CARD);
  const [cardErrors, setCardErrors] = useState<Errors<CardDetails>>({});
  const [placing, setPlacing] = useState(false);

  if (!hydrated) return <Container className="min-h-[60vh]" />;

  if (items.length === 0) {
    return (
      <Container className="flex min-h-[60vh] flex-col items-start justify-center gap-5">
        <Eyebrow>Checkout</Eyebrow>
        <h1 className="text-5xl font-extralight tracking-tight">Your cart is empty</h1>
        <p className="text-ink-3">Add a build to your cart to check out.</p>
        <Link href="/shop/" className={buttonStyles()}>Browse builds</Link>
      </Container>
    );
  }

  const subtotal = cartSubtotal(items);
  const shippingCost = DELIVERY_METHODS.find((d) => d.id === delivery)!.price;

  const next = (e: FormEvent) => {
    e.preventDefault();
    if (step === 0) {
      const errors = validateShipping(shipping);
      setShippingErrors(errors);
      if (!isEmpty(errors)) return;
    }
    if (step === 2) {
      const errors = validateCard(card);
      setCardErrors(errors);
      if (!isEmpty(errors)) return;
    }
    if (step < 3) {
      setStep(step + 1);
      return;
    }
    placeOrder();
  };

  const placeOrder = () => {
    setPlacing(true);
    const order: Order = {
      id: newOrderId(),
      createdAt: Date.now(),
      items,
      shipping,
      delivery,
      subtotal,
      shippingCost,
      total: subtotal + shippingCost,
      cardLast4: card.number.replace(/\s/g, "").slice(-4),
    };
    // Simulated processing delay.
    window.setTimeout(() => {
      addOrder(order);
      clearCart();
      router.push(`/orders/?id=${order.id}`);
    }, 1200);
  };

  const setS = (key: keyof ShippingDetails) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setShipping((s) => ({ ...s, [key]: e.target.value }));

  return (
    <Container className="pt-12">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <h1 className="text-4xl font-extralight tracking-tight">Checkout</h1>
        <StepIndicator steps={STEPS} current={step} />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <form onSubmit={next} noValidate className="space-y-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5"
            >
              {step === 0 && (
                <>
                  <h2 className="text-xl font-light">Shipping address</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Full name" name="fullName" autoComplete="name" value={shipping.fullName} onChange={setS("fullName")} error={shippingErrors.fullName} />
                    <Field label="Email" name="email" type="email" autoComplete="email" value={shipping.email} onChange={setS("email")} error={shippingErrors.email} />
                    <Field label="Address" name="address" autoComplete="street-address" className="sm:col-span-2" value={shipping.address} onChange={setS("address")} error={shippingErrors.address} />
                    <Field label="City" name="city" autoComplete="address-level2" value={shipping.city} onChange={setS("city")} error={shippingErrors.city} />
                    <Field label="Postal code" name="postalCode" autoComplete="postal-code" value={shipping.postalCode} onChange={setS("postalCode")} error={shippingErrors.postalCode} />
                    <label className="flex flex-col gap-1.5 sm:col-span-2">
                      <span className="text-[13px] text-ink-2">Country</span>
                      <select value={shipping.country} onChange={setS("country")} className="h-11 rounded-md border border-line bg-surface px-3 text-sm outline-none focus:border-ink-3">
                        {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </label>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <h2 className="text-xl font-light">Delivery method</h2>
                  <div className="space-y-3" role="radiogroup">
                    {DELIVERY_METHODS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        role="radio"
                        aria-checked={delivery === m.id}
                        onClick={() => setDelivery(m.id)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg border p-5 text-left transition-colors",
                          delivery === m.id ? "border-ink/70 bg-surface" : "border-line hover:border-line-strong",
                        )}
                      >
                        <span>
                          <span className="block text-[15px] font-normal">{m.label}</span>
                          <span className="block text-sm text-ink-3">{m.eta}</span>
                        </span>
                        <span className="font-mono text-sm">{m.price === 0 ? "Free" : formatPrice(m.price)}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <h2 className="text-xl font-light">Payment</h2>
                  <p className="rounded-md border border-sun/60 bg-sun-soft px-4 py-3 text-sm text-ink-2">
                    Demo checkout — type any 16 digits. Nothing is charged and no data leaves your browser.
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Name on card" name="ccname" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} error={cardErrors.name} className="sm:col-span-2" />
                    <Field label="Card number" name="cardnumber" inputMode="numeric" placeholder="4242 4242 4242 4242" value={card.number} onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })} error={cardErrors.number} className="sm:col-span-2" />
                    <Field label="Expiry" name="exp" inputMode="numeric" placeholder="MM/YY" value={card.expiry} onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })} error={cardErrors.expiry} />
                    <Field label="CVC" name="cvc" inputMode="numeric" placeholder="123" maxLength={4} value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "") })} error={cardErrors.cvc} />
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <h2 className="text-xl font-light">Review</h2>
                  <dl className="divide-y divide-line rounded-lg border border-line bg-surface/50 text-sm">
                    <ReviewRow label="Ship to" value={`${shipping.fullName}, ${shipping.address}, ${shipping.city} ${shipping.postalCode}, ${shipping.country}`} onEdit={() => setStep(0)} />
                    <ReviewRow label="Delivery" value={DELIVERY_METHODS.find((d) => d.id === delivery)!.label} onEdit={() => setStep(1)} />
                    <ReviewRow label="Payment" value={`Card ending ${card.number.replace(/\s/g, "").slice(-4)}`} onEdit={() => setStep(2)} />
                  </dl>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between border-t border-line pt-6">
            {step > 0 ? (
              <button type="button" onClick={() => setStep(step - 1)} className={buttonStyles({ variant: "ghost" })}>
                <ArrowLeft size={14} strokeWidth={1.25} /> Back
              </button>
            ) : (
              <span />
            )}
            <button type="submit" disabled={placing} className={buttonStyles({ variant: step === 3 ? "accent" : "primary", size: "lg" })}>
              {step === 3 && <Lock size={15} strokeWidth={1.25} />}
              {placing ? "Placing order…" : step === 3 ? `Place order · ${formatPrice(subtotal + shippingCost)}` : "Continue"}
            </button>
          </div>
        </form>

        <OrderSummary items={items} subtotal={subtotal} shipping={step >= 1 ? shippingCost : null} />
      </div>
    </Container>
  );
}

function ReviewRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <div className="flex items-start justify-between gap-6 p-4">
      <dt className="w-24 shrink-0 text-ink-3">{label}</dt>
      <dd className="flex-1">{value}</dd>
      <button type="button" onClick={onEdit} className="text-xs text-ink-3 underline-offset-4 hover:text-ink hover:underline">
        Edit
      </button>
    </div>
  );
}
