"use client";

import { useEffect } from "react";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/use-hydrated";
import { thumbnailKey, useThumbnailStore, type ThumbnailVariant } from "@/store/thumbnail-store";
import type { KeyboardConfig } from "@/types/keyboard";

interface BuildImageProps {
  config: KeyboardConfig;
  variant?: ThumbnailVariant;
  alt: string;
  className?: string;
}

/** Real render of a build, produced by the shared off-screen studio and faded in when ready. */
export function BuildImage({ config, variant = "assembled", alt, className }: BuildImageProps) {
  const hydrated = useHydrated();
  const request = useThumbnailStore((s) => s.request);
  const key = thumbnailKey(config, variant);
  const src = useThumbnailStore((s) => s.images[key]);

  useEffect(() => {
    if (hydrated) request(config, variant);
  }, [hydrated, request, config, variant]);

  return (
    // Positioned by the caller when it passes `absolute`; relative otherwise, so the layers inside fill it.
    <span className={cn("block overflow-hidden", !className?.includes("absolute") && "relative", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- data URL from the renderer */}
      {src && <img src={src} alt={alt} className="absolute inset-0 h-full w-full animate-[fade-in_600ms_ease-out] object-contain" />}
      {!src && (
        <span className="absolute inset-0 flex items-center justify-center" aria-label={`Rendering ${alt}`}>
          <span className="h-px w-1/3 overflow-hidden bg-line">
            <span className="block h-full w-1/3 animate-[loading_1.1s_ease-in-out_infinite] bg-accent" />
          </span>
        </span>
      )}
    </span>
  );
}
