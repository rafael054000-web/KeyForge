"use client";

import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { motion } from "motion/react";
import { Swatch } from "@/components/ui/Swatch";
import { CATEGORY_ORDER, PARTS } from "@/data/parts";
import { cn } from "@/lib/cn";
import { pad2 } from "@/lib/format";
import { useMediaQuery } from "@/lib/use-media-query";
import type { CategoryId, KeyboardConfig } from "@/types/keyboard";

interface OptionPanelProps {
  category: CategoryId;
  config: KeyboardConfig;
  onChange: (category: CategoryId, optionId: string) => void;
  onNavigate: (category: CategoryId) => void;
  onClose: () => void;
}

export const PANEL_WIDTH = 392;

export function OptionPanel({ category, config, onChange, onNavigate, onClose }: OptionPanelProps) {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const data = PARTS[category];
  const index = CATEGORY_ORDER.indexOf(category);
  const prev = CATEGORY_ORDER[(index - 1 + CATEGORY_ORDER.length) % CATEGORY_ORDER.length];
  const next = CATEGORY_ORDER[(index + 1) % CATEGORY_ORDER.length];

  // Slides over the stage (no layout change), so the canvas never resizes mid-animation.
  const motionProps = isDesktop
    ? { initial: { x: 48, opacity: 0 }, animate: { x: 0, opacity: 1 }, exit: { x: 48, opacity: 0 } }
    : { initial: { y: "100%" }, animate: { y: 0 }, exit: { y: "100%" } };

  return (
    <motion.aside
      {...motionProps}
      transition={{ type: "tween", ease: [0.22, 1, 0.36, 1], duration: 0.6 }}
      className={cn(
        "z-30 overflow-hidden bg-paper",
        isDesktop ? "absolute inset-y-0 right-0 border-l border-line" : "fixed inset-x-0 bottom-0 max-h-[70svh] rounded-t-xl border-t border-line shadow-[0_-12px_40px_rgb(0_0_0/0.08)]",
      )}
      aria-label={`${data.label} options`}
    >
      <div className="flex h-full flex-col" style={{ width: isDesktop ? PANEL_WIDTH : "100%" }}>
        <header className="border-b border-line px-6 pb-5 pt-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] tracking-[0.18em] text-ink-3">
              {pad2(index + 1)} / {pad2(CATEGORY_ORDER.length)}
            </span>
            <div className="flex items-center gap-1">
              <IconButton label={`Previous: ${PARTS[prev].label}`} onClick={() => onNavigate(prev)}>
                <ChevronLeft size={16} strokeWidth={1.25} />
              </IconButton>
              <IconButton label={`Next: ${PARTS[next].label}`} onClick={() => onNavigate(next)}>
                <ChevronRight size={16} strokeWidth={1.25} />
              </IconButton>
              <IconButton label="Close panel" onClick={onClose}>
                <X size={16} strokeWidth={1.25} />
              </IconButton>
            </div>
          </div>
          <motion.div key={category} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <h2 className="mt-3 text-[28px] font-extralight leading-tight tracking-tight">{data.label}</h2>
            <p className="mt-1 text-sm text-ink-3">{data.summary}</p>
          </motion.div>
        </header>

        <ul key={category} className="flex-1 space-y-2 overflow-y-auto p-4" role="radiogroup" aria-label={data.label}>
          {data.options.map((option, i) => {
            const active = config[category] === option.id;
            return (
              <motion.li
                key={option.id}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * i, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onChange(category, option.id)}
                  className={cn(
                    "group flex w-full gap-4 rounded-lg border p-3 text-left transition-colors",
                    active ? "border-ink/70 bg-surface" : "border-line bg-surface/40 hover:border-line-strong hover:bg-surface",
                  )}
                >
                  <Swatch background={option.swatch} className="h-14 w-14" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-normal">{option.name}</span>
                      <span
                        className={cn(
                          "flex h-5 w-5 items-center justify-center rounded-full border transition-colors",
                          active ? "border-accent-strong bg-accent text-ink" : "border-line-strong text-transparent",
                        )}
                      >
                        <Check size={12} strokeWidth={1.75} />
                      </span>
                    </span>
                    <span className="mt-0.5 text-[13px] leading-snug text-ink-3">{option.description}</span>
                    <span className="mt-2 flex flex-wrap gap-1">
                      {option.tags.map((tag) => (
                        <span key={tag} className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wide text-ink-3">
                          {tag}
                        </span>
                      ))}
                    </span>
                  </span>
                </button>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </motion.aside>
  );
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-ink/5 hover:text-ink"
    >
      {children}
    </button>
  );
}
