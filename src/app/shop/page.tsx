import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BuildCard } from "@/components/shop/BuildCard";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { BUILDS } from "@/data/builds";

export const metadata: Metadata = { title: "Shop", description: "Signature KeyForge 75 builds, ready to order or customize." };

export default function ShopPage() {
  return (
    <Container className="pt-16">
      <Eyebrow>Shop</Eyebrow>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
        <h1 className="text-[clamp(40px,5vw,72px)] font-extralight leading-none tracking-[-0.04em]">Signature builds</h1>
        <p className="max-w-sm text-sm text-ink-3">
          Every build ships assembled, lubed and sound-tested. Open any of them in the configurator to make it yours.
        </p>
      </div>
      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {BUILDS.map((build, i) => (
          <BuildCard key={build.slug} build={build} index={i} />
        ))}
      </div>
      <Link
        href="/configure/"
        className="group mt-5 flex items-center justify-between rounded-xl border border-dashed border-line-strong p-8 transition-colors hover:border-ink-3 hover:bg-surface/50"
      >
        <div>
          <p className="text-2xl font-extralight tracking-tight">Start from scratch</p>
          <p className="mt-1 text-sm text-ink-3">Pick every layer yourself in the 3D configurator.</p>
        </div>
        <ArrowRight size={20} strokeWidth={1.25} className="transition-transform group-hover:translate-x-1" />
      </Link>
    </Container>
  );
}
