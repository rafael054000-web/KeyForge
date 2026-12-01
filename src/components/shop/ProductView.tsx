"use client";

import { ArrowLeft, Layers, ShoppingBag, SlidersHorizontal, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Swatch } from "@/components/ui/Swatch";
import { CATEGORY_ORDER, PARTS } from "@/data/parts";
import { KeyboardStage } from "@/features/keyboard";
import { formatPrice } from "@/lib/format";
import { getOption } from "@/lib/parts";
import { useCartStore } from "@/store/cart-store";
import { useConfigStore } from "@/store/config-store";
import { useViewStore } from "@/store/view-store";
import type { Build } from "@/types/commerce";

export function ProductView({ build }: { build: Build }) {
  const router = useRouter();
  const addToCart = useCartStore((s) => s.add);
  const loadConfig = useConfigStore((s) => s.load);
  const exploded = useViewStore((s) => s.exploded);
  const toggleExploded = useViewStore((s) => s.toggleExploded);

  const customize = () => {
    loadConfig(build.config, build.name);
    router.push("/configure/");
  };

  return (
    <Container className="pt-8">
      <Link href="/shop/" className="inline-flex items-center gap-1.5 text-sm text-ink-3 hover:text-ink">
        <ArrowLeft size={14} strokeWidth={1.25} /> All builds
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.35fr_1fr]">
        <div className="relative h-[460px] overflow-hidden rounded-xl border border-line bg-stage md:h-[620px]">
          <KeyboardStage
            config={build.config}
            initialExploded={false}
            autoRotate
            cameraPosition={[12, 19, 26]}
            distance={{ assembled: 23, exploded: 44 }}
          />
          <button
            type="button"
            onClick={toggleExploded}
            className={buttonStyles({ variant: "secondary", size: "sm", className: "absolute bottom-4 left-4" })}
          >
            <Layers size={14} strokeWidth={1.25} />
            {exploded ? "Assemble" : "Explode view"}
          </button>
        </div>

        <div className="lg:pt-4">
          <Eyebrow>KeyForge 75 · Signature build</Eyebrow>
          <h1 className="mt-3 text-5xl font-extralight tracking-[-0.03em]">{build.name}</h1>
          <p className="mt-2 text-ink-3">{build.tagline}</p>
          <p className="mt-6 font-mono text-2xl font-light">{formatPrice(build.price)}</p>
          <p className="mt-6 leading-relaxed text-ink-2">{build.description}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => addToCart({ name: build.name, price: build.price, slug: build.slug, config: build.config })}
              className={buttonStyles({ variant: "primary", size: "lg" })}
            >
              <ShoppingBag size={16} strokeWidth={1.25} /> Add to cart
            </button>
            <button type="button" onClick={customize} className={buttonStyles({ variant: "secondary", size: "lg" })}>
              <SlidersHorizontal size={16} strokeWidth={1.25} /> Customize this build
            </button>
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-ink-3">
            <Truck size={14} strokeWidth={1.25} /> Free standard shipping · ships in 48 h
          </p>

          <dl className="mt-10 divide-y divide-line border-y border-line">
            {CATEGORY_ORDER.map((id) => {
              const option = getOption(build.config, id);
              return (
                <div key={id} className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-sm text-ink-3">{PARTS[id].label}</dt>
                  <dd className="flex items-center gap-2.5 text-sm">
                    {option.name}
                    <Swatch background={option.swatch} className="h-4 w-4" />
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </Container>
  );
}
