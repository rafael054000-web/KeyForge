import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { BuildStrip } from "@/components/ui/BuildStrip";
import { formatPrice } from "@/lib/format";
import type { Build } from "@/types/commerce";

export function BuildCard({ build, index }: { build: Build; index: number }) {
  return (
    <Link
      href={`/shop/${build.slug}/`}
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface/50 transition-colors hover:border-line-strong hover:bg-surface"
    >
      <div className="relative flex aspect-[4/3] items-center justify-center bg-stage bg-grid p-10">
        <span className="absolute left-4 top-4 font-mono text-[11px] text-ink-3">{String(index + 1).padStart(2, "0")}</span>
        <ArrowUpRight
          size={18}
          strokeWidth={1.25}
          className="absolute right-4 top-4 text-ink-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
        />
        <BuildStrip config={build.config} className="w-full max-w-[260px] transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-1" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-xl font-light tracking-tight">{build.name}</h3>
          <span className="font-mono text-sm text-ink-2">{formatPrice(build.price)}</span>
        </div>
        <p className="text-sm text-ink-3">{build.tagline}</p>
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {build.highlights.map((h) => (
            <li key={h} className="rounded border border-line px-2 py-0.5 text-[11px] text-ink-2">
              {h}
            </li>
          ))}
        </ul>
      </div>
    </Link>
  );
}
