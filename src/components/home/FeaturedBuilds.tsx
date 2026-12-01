import Link from "next/link";
import { BuildCard } from "@/components/shop/BuildCard";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { BUILDS } from "@/data/builds";

export function FeaturedBuilds() {
  return (
    <section className="border-t border-line py-24">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Eyebrow>Ready-made builds</Eyebrow>
            <h2 className="mt-4 text-[clamp(32px,3.6vw,48px)] font-extralight tracking-[-0.03em]">Start from a signature</h2>
          </div>
          <Link href="/shop/" className="text-sm text-ink-2 underline-offset-4 hover:text-ink hover:underline">
            View all builds
          </Link>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {BUILDS.map((build, i) => (
            <BuildCard key={build.slug} build={build} index={i} />
          ))}
        </div>
      </Container>
    </section>
  );
}
