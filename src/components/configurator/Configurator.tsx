"use client";

import { MousePointerClick, ShoppingBag } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect } from "react";
import { buttonStyles } from "@/components/ui/button";
import { getBuild } from "@/data/builds";
import { KeyboardStage } from "@/features/keyboard";
import { describeBuild } from "@/lib/builds";
import { decodeConfig } from "@/lib/share";
import { useHydrated } from "@/lib/use-hydrated";
import { useCartStore } from "@/store/cart-store";
import { useConfigStore } from "@/store/config-store";
import { useViewStore } from "@/store/view-store";
import { CATEGORY_IDS, type CategoryId } from "@/types/keyboard";
import { CategoryDock } from "./CategoryDock";
import { OptionPanel, PANEL_WIDTH } from "./OptionPanel";
import { useMediaQuery } from "@/lib/use-media-query";
import { StageToolbar } from "./StageToolbar";

const isCategory = (value: string | null): value is CategoryId =>
  value !== null && (CATEGORY_IDS as readonly string[]).includes(value);

/** Applies ?b= (shared build), ?preset= and ?focus= once on load. */
function useUrlState() {
  const params = useSearchParams();
  const load = useConfigStore((s) => s.load);
  const select = useViewStore((s) => s.select);

  useEffect(() => {
    const shared = decodeConfig(params.get("b"));
    const preset = getBuild(params.get("preset") ?? "");
    if (shared) load(shared, "Shared build");
    else if (preset) load(preset.config, preset.name);

    const focus = params.get("focus");
    if (isCategory(focus)) {
      const id = window.setTimeout(() => select(focus), 1400);
      return () => window.clearTimeout(id);
    }
  }, [params, load, select]);
}

export function Configurator() {
  useUrlState();
  const hydrated = useHydrated();
  const { config, baseName, setOption, reset } = useConfigStore();
  const { selected, select, exploded, toggleExploded, setExploded } = useViewStore();
  const addToCart = useCartStore((s) => s.add);
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const inset = selected && isDesktop ? PANEL_WIDTH : 0;

  const handleSelect = useCallback(
    (category: CategoryId) => {
      select(category);
      setExploded(true);
    },
    [select, setExploded],
  );

  const handleAddToCart = () => {
    const { name, price, slug } = describeBuild(config, baseName);
    addToCart({ name, price, slug, config });
  };

  const title = hydrated ? baseName : "Custom build";

  return (
    <div className="relative h-[calc(100svh-85px)] min-h-[620px] overflow-hidden">
      <section className="relative h-full overflow-hidden bg-stage" aria-label="3D configurator">
        {hydrated && (
          <KeyboardStage
            config={config}
            interactive
            showCallouts
            onSelect={handleSelect}
            onBackgroundClick={() => select(null)}
            rightInset={inset}
            wheelRotate
          />
        )}

        <div
          className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 p-5 transition-[padding] duration-700 ease-[var(--ease-out-soft)]"
          style={{ paddingRight: inset + 20 }}
        >
          <div className="pointer-events-auto">
            <StageToolbar
              title={title}
              config={config}
              exploded={exploded}
              onToggleExplode={toggleExploded}
              onReset={() => {
                reset();
                select(null);
              }}
            />
          </div>
          <button type="button" onClick={handleAddToCart} className={buttonStyles({ variant: "primary", className: "pointer-events-auto" })}>
            <ShoppingBag size={15} strokeWidth={1.25} />
            Add to cart
          </button>
        </div>

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-4 transition-[padding] duration-700 ease-[var(--ease-out-soft)]"
          style={{ paddingRight: inset + 16 }}
        >
          {!selected && (
            <p className="flex items-center gap-2 rounded-full bg-paper/80 px-3 py-1 text-xs text-ink-3 backdrop-blur">
              <MousePointerClick size={13} strokeWidth={1.25} />
              Click a part to customize · scroll to rotate
            </p>
          )}
          <div className="pointer-events-auto max-w-full">
            <CategoryDock config={config} selected={selected} onSelect={handleSelect} />
          </div>
        </div>
      </section>

      <AnimatePresence>
        {selected && (
          <OptionPanel
            key="panel"
            category={selected}
            config={config}
            onChange={setOption}
            onNavigate={handleSelect}
            onClose={() => select(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
