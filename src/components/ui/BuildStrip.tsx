import { PARTS } from "@/data/parts";
import { getOption } from "@/lib/parts";
import { cn } from "@/lib/cn";
import type { CategoryId, KeyboardConfig } from "@/types/keyboard";

const SHOWN: CategoryId[] = ["keycaps", "switches", "topCase", "plate", "pcb", "bottomCase"];
/** Horizontal inset per band, mimicking the exploded stack silhouette. */
const INSET = ["7%", "9%", "0%", "3%", "3%", "0%"];

/** Compact visual fingerprint of a build: one swatch band per key layer. */
export function BuildStrip({ config, className }: { config: KeyboardConfig; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-[3px]", className)} aria-hidden>
      {SHOWN.map((id, i) => (
        <div
          key={id}
          className="h-3 rounded-[3px] border border-ink/10"
          style={{ background: getOption(config, id).swatch, marginInline: INSET[i] }}
          title={PARTS[id].label}
        />
      ))}
    </div>
  );
}
