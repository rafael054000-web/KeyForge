"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { KeyboardStage } from "@/features/keyboard";
import { useHydrated } from "@/lib/use-hydrated";
import { useConfigStore } from "@/store/config-store";

export function Hero() {
  const router = useRouter();
  const hydrated = useHydrated();
  const config = useConfigStore((s) => s.config);

  return (
    <section className="border-b border-line">
      <Container className="grid gap-8 pb-10 pt-14 md:grid-cols-[1.25fr_1fr] md:items-end md:pt-20">
        <div>
          <Eyebrow>75% · Gasket mount · Hot-swap</Eyebrow>
          <h1 className="mt-6 text-[clamp(52px,7.4vw,112px)] font-extralight leading-[0.92] tracking-[-0.045em]">
            Every layer,
            <br />
            <span className="text-ink-3">your call.</span>
          </h1>
        </div>
        <div className="space-y-6 md:pb-3">
          <p className="max-w-md text-[17px] leading-relaxed text-ink-2">
            Configure a custom keyboard part by part — from the keycaps down to the foam inside the case — and see every
            change in 3D before it&apos;s built.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/configure/" className={buttonStyles({ variant: "primary", size: "lg" })}>
              Start configuring
              <ArrowRight size={16} strokeWidth={1.25} />
            </Link>
            <Link href="/shop/" className={buttonStyles({ variant: "secondary", size: "lg" })}>
              Shop builds
            </Link>
          </div>
        </div>
      </Container>

      <div className="relative h-[min(82vh,820px)] min-h-[520px] border-t border-line bg-stage">
        {hydrated && (
          <KeyboardStage
            config={config}
            interactive
            showCallouts
            enableZoom={false}
            onSelect={(category) => router.push(`/configure/?focus=${category}`)}
          />
        )}
        <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2">
          <Eyebrow className="rounded-full bg-paper/80 px-3 py-1 backdrop-blur">Drag to rotate · Click a part to customize</Eyebrow>
        </div>
      </div>
    </section>
  );
}
