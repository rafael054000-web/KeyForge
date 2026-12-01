"use client";

import { create } from "zustand";
import type { CategoryId } from "@/types/keyboard";

/** Transient 3D view state shared between the canvas and the surrounding UI. */
interface ViewState {
  hovered: CategoryId | null;
  selected: CategoryId | null;
  exploded: boolean;
  setHovered: (category: CategoryId | null) => void;
  select: (category: CategoryId | null) => void;
  setExploded: (exploded: boolean) => void;
  toggleExploded: () => void;
}

export const useViewStore = create<ViewState>()((set) => ({
  hovered: null,
  selected: null,
  exploded: true,
  setHovered: (hovered) => set({ hovered }),
  select: (selected) => set({ selected }),
  setExploded: (exploded) => set({ exploded }),
  toggleExploded: () => set((s) => ({ exploded: !s.exploded })),
}));
