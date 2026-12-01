import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { CATEGORY_ORDER, PARTS } from "@/data/parts";
import { pad2 } from "@/lib/format";

export function LayersSection() {
  return (
    <section className="py-24">
      <Container className="grid gap-12 md:grid-cols-[1fr_1.4fr]">
        <div className="md:sticky md:top-24 md:self-start">
          <Eyebrow>The stack</Eyebrow>
          <h2 className="mt-4 text-[clamp(36px,4.4vw,60px)] font-extralight leading-[1.02] tracking-[-0.03em]">
            Built in layers.
            <br />
            <span className="text-ink-3">Tuned by you.</span>
          </h2>
          <p className="mt-6 max-w-sm text-ink-2">
            Each layer changes how the board feels and sounds. Pick a plate for stiffness, foams for tone, gaskets for
            flex — the configurator explains every choice.
          </p>
        </div>
        <ol className="border-t border-line">
          {CATEGORY_ORDER.map((id, i) => {
            const part = PARTS[id];
            return (
              <li key={id} className="border-b border-line">
                <Link
                  href={`/configure/?focus=${id}`}
                  className="group grid grid-cols-[44px_1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-surface/50"
                >
                  <span className="font-mono text-xs text-ink-3 group-hover:text-accent-strong">{pad2(i + 1)}</span>
                  <span>
                    <span className="block text-lg font-light tracking-tight">{part.label}</span>
                    <span className="block text-sm text-ink-3">{part.summary}</span>
                  </span>
                  <span className="flex items-center gap-3 text-xs text-ink-3">
                    <span className="hidden font-mono sm:inline">{part.options.length} options</span>
                    <ArrowRight
                      size={16}
                      strokeWidth={1.25}
                      className="-translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-ink group-hover:opacity-100"
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
