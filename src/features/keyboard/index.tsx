"use client";

import dynamic from "next/dynamic";
import type { KeyboardStageProps } from "./KeyboardStage";

function StageLoading() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-stage">
      <div className="flex flex-col items-center gap-3 text-ink-3">
        <div className="h-px w-24 overflow-hidden bg-line">
          <div className="h-full w-1/3 animate-[loading_1.1s_ease-in-out_infinite] bg-accent" />
        </div>
        <span className="font-mono text-[11px] uppercase tracking-[0.2em]">Assembling</span>
      </div>
    </div>
  );
}

/** Client-only 3D stage, code-split so pages render instantly. */
export const KeyboardStage = dynamic<KeyboardStageProps>(() => import("./KeyboardStage"), {
  ssr: false,
  loading: StageLoading,
});

export type { KeyboardStageProps };
