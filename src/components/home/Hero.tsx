"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { KeyboardStage } from "@/features/keyboard";
import { useHydrated } from "@/lib/use-hydrated";
import { useConfigStore } from "@/store/config-store";

const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);
/** Portion of the scroll track used to explode the board; the rest holds the finished view. */
const EXPLODE_SPAN = 0.78;

/**
 * Scroll-driven hero: a tall track with a sticky 3D stage. Scrolling explodes the keyboard,
 * swings the camera and fades the copy out, then the callouts appear.
 */
export function Hero() {
  const router = useRouter();
  const hydrated = useHydrated();
  const config = useConfigStore((s) => s.config);

  const trackRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const progressRef = useRef(0);
  const orbitRef = useRef(-0.42);
  const shiftRef = useRef(0);

  useEffect(() => {
    const update = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      const p = clamp01(-rect.top / Math.max(scrollable, 1));
      const explode = clamp01(p / EXPLODE_SPAN);

      progressRef.current = explode;
      orbitRef.current = -0.42 + explode * 0.62;
      // While the copy is visible the board sits to the right of it.
      shiftRef.current = -Math.min(rect.width * 0.16, 240) * (1 - clamp01(explode * 1.6));

      const copy = copyRef.current;
      if (copy) {
        const fade = clamp01(explode * 2.4);
        copy.style.opacity = String(1 - fade);
        copy.style.transform = `translate3d(0, ${-fade * 32}px, 0)`;
        copy.style.pointerEvents = fade > 0.6 ? "none" : "";
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${explode})`;
      if (hintRef.current) hintRef.current.style.opacity = String(1 - clamp01((explode - 0.85) / 0.15));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section ref={trackRef} className="relative h-[280vh] border-b border-line" aria-label="Introduction">
      <div className="sticky top-14 h-[calc(100svh-56px)] min-h-[560px] overflow-hidden bg-stage">
        {hydrated && (
          <KeyboardStage
            config={config}
            interactive
            showCallouts
            progressRef={progressRef}
            orbitRef={orbitRef}
            shiftRef={shiftRef}
            distance={{ assembled: 37, exploded: 47 }}
            cameraPosition={[-6, 30, 36]}
            onSelect={(category) => router.push(`/configure/?focus=${category}`)}
          />
        )}

        <div ref={copyRef} className="pointer-events-none absolute inset-x-0 top-0 will-change-transform">
          <Container className="pt-[8vh]">
            <div className="pointer-events-auto max-w-[520px]">
              <Eyebrow>75% · Gasket mount · Hot-swap</Eyebrow>
              <h1 className="mt-6 text-[clamp(52px,6.6vw,104px)] font-extralight leading-[0.92] tracking-[-0.045em]">
                Every layer,
                <br />
                <span className="text-ink-3">your call.</span>
              </h1>
              <p className="mt-6 max-w-sm text-[17px] leading-relaxed text-ink-2">
                Configure a custom keyboard part by part — from the keycaps down to the foam inside the case.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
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
        </div>

        <div ref={hintRef} className="pointer-events-none absolute bottom-6 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2">
          <Eyebrow>Scroll to take it apart</Eyebrow>
          <span className="block h-px w-28 overflow-hidden bg-line-strong/60">
            <span ref={barRef} className="block h-full w-full origin-left scale-x-0 bg-accent-strong" />
          </span>
        </div>
      </div>
    </section>
  );
}
