"use client";

import dynamic from "next/dynamic";
import { useThumbnailStore } from "@/store/thumbnail-store";

const ThumbnailStudio = dynamic(() => import("./ThumbnailStudio"), { ssr: false });

/** Loads the off-screen renderer only once some component asks for a thumbnail. */
export function ThumbnailHost() {
  const needed = useThumbnailStore((s) => s.queue.length > 0 || Object.keys(s.images).length > 0);
  return needed ? <ThumbnailStudio /> : null;
}
