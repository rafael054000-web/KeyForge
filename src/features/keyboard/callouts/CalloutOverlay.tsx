"use client";

import { useEffect, useRef } from "react";
import { CATEGORY_ORDER, PARTS } from "@/data/parts";
import { cn } from "@/lib/cn";
import { pad2 } from "@/lib/format";
import { getOption } from "@/lib/parts";
import { useViewStore } from "@/store/view-store";
import type { CategoryId, KeyboardConfig } from "@/types/keyboard";
import { LAYERS, type LayerId } from "../layers";
import { useStageBus, type CalloutPoint } from "../scene/stage-context";

const LABEL_WIDTH = 168;
const EDGE = 20;
const MIN_GAP = 44;
const ELBOW = 36;
const MIN_STAGE_WIDTH = 820;

const CALLOUT_LAYERS = LAYERS.filter((l) => l.callout);

interface Slot {
  id: LayerId;
  ax: number;
  ay: number;
  y: number;
}

/** Spreads labels vertically so they never overlap, keeping them close to their anchors. */
function resolveSlots(points: CalloutPoint[], height: number): Slot[] {
  const slots = points.map((p) => ({ id: p.id, ax: p.x, ay: p.y, y: p.y })).sort((a, b) => a.ay - b.ay);
  for (let i = 1; i < slots.length; i++) slots[i].y = Math.max(slots[i].y, slots[i - 1].y + MIN_GAP);
  const overflow = slots.length ? slots[slots.length - 1].y - (height - 40) : 0;
  if (overflow > 0) {
    for (let i = slots.length - 1; i >= 0; i--) {
      const limit = i === slots.length - 1 ? height - 40 : slots[i + 1].y - MIN_GAP;
      slots[i].y = Math.min(slots[i].y, limit);
    }
  }
  return slots;
}

interface CalloutOverlayProps {
  config: KeyboardConfig;
  onSelect?: (category: CategoryId) => void;
}

/**
 * Technical-drawing style labels with leader lines, drawn in DOM over the canvas.
 * Positions are written imperatively every frame; React only renders structure and text.
 */
export function CalloutOverlay({ config, onSelect }: CalloutOverlayProps) {
  const bus = useStageBus();
  const selectedRef = useRef<CategoryId | null>(null);
  const hovered = useViewStore((s) => s.hovered);
  const selected = useViewStore((s) => s.selected);
  const setHovered = useViewStore((s) => s.setHovered);
  selectedRef.current = selected;
  const rootRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<Partial<Record<LayerId, HTMLButtonElement | null>>>({});
  const lineRefs = useRef<Partial<Record<LayerId, SVGPolylineElement | null>>>({});
  const dotRefs = useRef<Partial<Record<LayerId, SVGCircleElement | null>>>({});

  useEffect(() => {
    bus.drawCallouts = (points, width, height, progress) => {
      const root = rootRef.current;
      if (!root) return;
      const visible = width >= MIN_STAGE_WIDTH ? Math.min(Math.max((progress - 0.82) / 0.18, 0), 1) : 0;
      root.style.opacity = String(visible);
      root.style.pointerEvents = visible > 0.6 ? "" : "none";
      if (visible === 0) return;

      const seen = new Set<LayerId>();
      for (const side of ["left", "right"] as const) {
        const focus = selectedRef.current;
        const sidePoints = points.filter((p) => {
          const layer = CALLOUT_LAYERS.find((l) => l.id === p.id);
          return layer?.callout?.side === side && (!focus || layer.category === focus);
        });
        for (const slot of resolveSlots(sidePoints, height)) {
          seen.add(slot.id);
          const label = labelRefs.current[slot.id];
          const line = lineRefs.current[slot.id];
          const dot = dotRefs.current[slot.id];
          const right = width - bus.inset;
          const labelX = side === "left" ? EDGE : right - EDGE - LABEL_WIDTH;
          const lineEnd = side === "left" ? EDGE + LABEL_WIDTH + 6 : right - EDGE - LABEL_WIDTH - 6;
          const elbow = side === "left" ? Math.min(lineEnd + ELBOW, slot.ax) : Math.max(lineEnd - ELBOW, slot.ax);
          if (label) {
            label.style.transform = `translate(${labelX}px, ${slot.y - 18}px)`;
            label.style.opacity = "1";
            label.style.pointerEvents = "";
          }
          line?.setAttribute("points", `${slot.ax},${slot.ay} ${elbow},${slot.y} ${lineEnd},${slot.y}`);
          line?.style.setProperty("opacity", "1");
          dot?.setAttribute("cx", String(slot.ax));
          dot?.setAttribute("cy", String(slot.ay));
          dot?.style.setProperty("opacity", "1");
        }
      }
      for (const layer of CALLOUT_LAYERS) {
        if (seen.has(layer.id)) continue;
        const label = labelRefs.current[layer.id];
        if (label) {
          label.style.opacity = "0";
          label.style.pointerEvents = "none";
        }
        lineRefs.current[layer.id]?.style.setProperty("opacity", "0");
        dotRefs.current[layer.id]?.style.setProperty("opacity", "0");
      }
    };
    return () => {
      bus.drawCallouts = undefined;
    };
  }, [bus]);

  return (
    <div ref={rootRef} className="pointer-events-none absolute inset-0 select-none" style={{ opacity: 0 }} aria-hidden={!onSelect}>
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        {CALLOUT_LAYERS.map((layer) => {
          const active = hovered === layer.category || selected === layer.category;
          return (
            <g key={layer.id} className={cn("transition-colors", active ? "text-accent-strong" : "text-ink-3")}>
              <polyline
                ref={(el) => {
                  lineRefs.current[layer.id] = el;
                }}
                fill="none"
                stroke="currentColor"
                strokeWidth={active ? 1.25 : 0.75}
                style={{ opacity: 0, transition: "opacity 400ms ease, stroke-width 300ms ease" }}
              />
              <circle
                ref={(el) => {
                  dotRefs.current[layer.id] = el;
                }}
                r={active ? 4 : 2.75}
                fill="var(--color-paper)"
                stroke="currentColor"
                strokeWidth={1.25}
                style={{ opacity: 0, transition: "opacity 400ms ease" }}
              />
            </g>
          );
        })}
      </svg>
      {CALLOUT_LAYERS.map((layer) => {
        const category = PARTS[layer.category];
        const index = CATEGORY_ORDER.indexOf(layer.category) + 1;
        const active = hovered === layer.category || selected === layer.category;
        const right = layer.callout?.side === "right";
        return (
          <button
            key={layer.id}
            type="button"
            ref={(el) => {
              labelRefs.current[layer.id] = el;
            }}
            onClick={() => onSelect?.(layer.category)}
            onMouseEnter={() => setHovered(layer.category)}
            onMouseLeave={() => setHovered(null)}
            tabIndex={onSelect ? 0 : -1}
            className={cn(
              "pointer-events-auto absolute left-0 top-0 flex h-9 flex-col justify-center rounded-md px-2",
              right ? "items-start text-left" : "items-end text-right",
              active ? "bg-surface/80 backdrop-blur" : "hover:bg-surface/60",
            )}
            style={{ width: LABEL_WIDTH, opacity: 0, transition: "opacity 400ms ease, background-color 300ms ease" }}
          >
            <span className="flex items-baseline gap-2 text-[13px] leading-none text-ink">
              <span className={cn("font-mono text-[10px]", active ? "text-accent-strong" : "text-ink-3")}>{pad2(index)}</span>
              <span className="font-normal">{category.label}</span>
            </span>
            <span className="mt-1 truncate text-[11px] leading-none text-ink-3">{getOption(config, layer.category).name}</span>
          </button>
        );
      })}
    </div>
  );
}
