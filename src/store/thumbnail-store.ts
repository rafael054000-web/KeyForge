"use client";

import { create } from "zustand";
import { encodeConfig } from "@/lib/share";
import type { KeyboardConfig } from "@/types/keyboard";

export type ThumbnailVariant = "assembled" | "exploded";

export interface ThumbnailJob {
  key: string;
  config: KeyboardConfig;
  variant: ThumbnailVariant;
}

interface ThumbnailState {
  images: Record<string, string>;
  queue: ThumbnailJob[];
  request: (config: KeyboardConfig, variant: ThumbnailVariant) => string;
  complete: (key: string, url: string) => void;
}

const CACHE_PREFIX = "keyforge:thumb:v1:";

export const thumbnailKey = (config: KeyboardConfig, variant: ThumbnailVariant) => `${encodeConfig(config)}-${variant}`;

function readCache(key: string): string | undefined {
  try {
    return sessionStorage.getItem(CACHE_PREFIX + key) ?? undefined;
  } catch {
    return undefined;
  }
}

function writeCache(key: string, url: string) {
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, url);
  } catch {
    // Storage full or unavailable: the in-memory cache still works.
  }
}

/**
 * Queue of still renders of real builds. One off-screen renderer works through it,
 * so any number of thumbnails costs a single WebGL context.
 */
export const useThumbnailStore = create<ThumbnailState>()((set, get) => ({
  images: {},
  queue: [],
  request: (config, variant) => {
    const key = thumbnailKey(config, variant);
    const { images, queue } = get();
    if (images[key] || queue.some((j) => j.key === key)) return key;
    const cached = readCache(key);
    if (cached) set({ images: { ...images, [key]: cached } });
    else set({ queue: [...queue, { key, config, variant }] });
    return key;
  },
  complete: (key, url) => {
    writeCache(key, url);
    set((s) => ({ images: { ...s.images, [key]: url }, queue: s.queue.filter((j) => j.key !== key) }));
  },
}));
