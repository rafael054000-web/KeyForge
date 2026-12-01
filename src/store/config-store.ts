"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_CONFIG } from "@/data/builds";
import type { CategoryId, KeyboardConfig } from "@/types/keyboard";

interface ConfigState {
  config: KeyboardConfig;
  /** Name shown in the configurator, e.g. "Custom build" or a preset name. */
  baseName: string;
  setOption: (category: CategoryId, optionId: string) => void;
  load: (config: KeyboardConfig, baseName?: string) => void;
  reset: () => void;
}

export const useConfigStore = create<ConfigState>()(
  persist(
    (set) => ({
      config: DEFAULT_CONFIG,
      baseName: "Custom build",
      setOption: (category, optionId) =>
        set((s) => ({ config: { ...s.config, [category]: optionId } })),
      load: (config, baseName = "Custom build") => set({ config: { ...DEFAULT_CONFIG, ...config }, baseName }),
      reset: () => set({ config: DEFAULT_CONFIG, baseName: "Custom build" }),
    }),
    { name: "keyforge:build", version: 1 },
  ),
);
