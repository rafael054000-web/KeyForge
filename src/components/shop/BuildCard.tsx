import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { BuildImage } from "@/components/ui/BuildImage";
import { formatPrice } from "@/lib/format";
import type { Build } from "@/types/commerce";

export function BuildCard({ build, index }: { build: Build; index: number }) {
  return (
    <Link
      href={`/shop/${build.slug}/`}
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-surface/50 transition-colors hover:border-line-strong hover:bg-surface"
    >
      <div className="relative aspect-[16/11] bg-stage bg-grid">
        <span className="absolute left-4 top-4 z-10 font-mono text-[11px] text-ink-3">{String(index + 1).padStart(2, "0")}</span>
        <ArrowUpRight
          size={18}
          strokeWidth={1.25}
          className="absolute right-4 top-4 z-10 text-ink-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
        />
        {/* Assembled shot by default; the exploded shot crossfades in on hover. */}
        <BuildImage
          config={build.config}
          alt={`${build.name}, assembled`}
          className="absolute inset-0 transition-[opacity,transform] duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[0.97] group-hover:opacity-0"
        />
        <BuildImage
          config={build.config}
          variant="exploded"
          alt={`${build.name}, exploded view`}
          className="absolute inset-0 scale-[1.03] opacity-0 transition-[opacity,transform] duration-700 ease-[var(--ease-out-soft)] group-hover:scale-100 group-hover:opacity-100"
        />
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
