"use client";

import { createContext, useContext, useRef, type ReactNode } from "react";
import type { LayerId } from "../layers";

export interface CalloutPoint {
  id: LayerId;
  x: number;
  y: number;
}

/**
 * Mutable channel between the render loop and DOM overlays.
 * Written every frame without React re-renders.
 */
export interface StageBus {
  /** Global explode progress, 0 assembled → 1 exploded. */
  progress: number;
  /** Current vertical offset per layer. */
  offsets: Partial<Record<LayerId, number>>;
  /** Layers whose part is currently removed (e.g. "No foam"). */
  hidden: Set<LayerId>;
  /** Set by the overlay; called by the projector with fresh screen positions. */
  drawCallouts?: (points: CalloutPoint[], width: number, height: number, progress: number) => void;
}

const StageContext = createContext<StageBus | null>(null);

export function StageProvider({ children }: { children: ReactNode }) {
  const bus = useRef<StageBus>({ progress: 0, offsets: {}, hidden: new Set() });
  return <StageContext.Provider value={bus.current}>{children}</StageContext.Provider>;
}

export function useStageBus(): StageBus {
  const bus = useContext(StageContext);
  if (!bus) throw new Error("useStageBus must be used inside <StageProvider>");
  return bus;
}
