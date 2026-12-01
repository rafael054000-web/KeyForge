"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useThumbnailStore } from "@/store/thumbnail-store";

const ThumbnailStudio = dynamic(() => import("./ThumbnailStudio"), { ssr: false });

/**
 * Loads the off-screen renderer only once some component asks for a thumbnail, and only
 * after the page has gone idle, so it never competes with a live 3D stage while it boots.
 */
export function ThumbnailHost() {
  const needed = useThumbnailStore((s) => s.queue.length > 0 || Object.keys(s.images).length > 0);
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    if (!needed || idle) return;
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => setIdle(true), { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(() => setIdle(true), 1200);
    return () => window.clearTimeout(id);
  }, [needed, idle]);

  return needed && idle ? <ThumbnailStudio /> : null;
}
