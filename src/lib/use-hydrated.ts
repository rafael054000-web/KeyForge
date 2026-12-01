"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** False during prerender and the first client render, true afterwards. Guards localStorage-backed UI. */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
