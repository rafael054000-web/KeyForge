"use client";

import { CATEGORY_ORDER, PARTS } from "@/data/parts";
import { cn } from "@/lib/cn";
import { pad2 } from "@/lib/format";
import { getOption } from "@/lib/parts";
import { useViewStore } from "@/store/view-store";
import type { CategoryId, KeyboardConfig } from "@/types/keyboard";

interface CategoryDockProps {
  config: KeyboardConfig;
  selected: CategoryId | null;
  onSelect: (category: CategoryId) => void;
}

/** Every category in one scrollable row — the keyboard-accessible way into the configurator. */
export function CategoryDock({ config, selected, onSelect }: CategoryDockProps) {
  const hovered = useViewStore((s) => s.hovered);
  const setHovered = useViewStore((s) => s.setHovered);

  return (
    <nav aria-label="Parts" className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-line bg-paper/85 p-1.5 backdrop-blur-md">
      {CATEGORY_ORDER.map((id, i) => {
        const active = selected === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            onMouseEnter={() => setHovered(id)}
            onMouseLeave={() => setHovered(null)}
            aria-pressed={active}
            className={cn(
              "flex min-w-[118px] shrink-0 flex-col items-start rounded-lg px-3 py-2 text-left transition-colors",
              active ? "bg-ink text-paper" : hovered === id ? "bg-surface" : "hover:bg-surface/70",
            )}
          >
            <span className="flex items-baseline gap-1.5 text-[13px]">
              <span className={cn("font-mono text-[10px]", active ? "text-accent" : "text-ink-3")}>{pad2(i + 1)}</span>
              {PARTS[id].label}
            </span>
            <span className={cn("mt-0.5 max-w-[150px] truncate text-[11px]", active ? "text-paper/60" : "text-ink-3")}>
              {getOption(config, id).name}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
