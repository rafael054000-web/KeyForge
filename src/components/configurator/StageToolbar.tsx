"use client";

import { Check, Layers, Link2, RotateCcw } from "lucide-react";
import { useState } from "react";
import { buttonStyles } from "@/components/ui/button";
import { encodeConfig } from "@/lib/share";
import type { KeyboardConfig } from "@/types/keyboard";

interface StageToolbarProps {
  title: string;
  config: KeyboardConfig;
  exploded: boolean;
  onToggleExplode: () => void;
  onReset: () => void;
}

export function StageToolbar({ title, config, exploded, onToggleExplode, onReset }: StageToolbarProps) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = new URL(window.location.href);
    url.search = `?b=${encodeConfig(config)}`;
    try {
      await navigator.clipboard.writeText(url.toString());
    } catch {
      window.history.replaceState(null, "", url);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="mr-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-3">KeyForge 75 · Gasket mount</p>
        <h1 className="text-[22px] font-extralight leading-tight tracking-tight">{title}</h1>
      </div>
      <button type="button" onClick={onToggleExplode} className={buttonStyles({ variant: "secondary", size: "sm" })}>
        <Layers size={14} strokeWidth={1.25} />
        {exploded ? "Assemble" : "Explode"}
      </button>
      <button type="button" onClick={share} className={buttonStyles({ variant: "secondary", size: "sm" })}>
        {copied ? <Check size={14} strokeWidth={1.5} /> : <Link2 size={14} strokeWidth={1.25} />}
        {copied ? "Link copied" : "Share"}
      </button>
      <button type="button" onClick={onReset} className={buttonStyles({ variant: "ghost", size: "sm" })} aria-label="Reset build">
        <RotateCcw size={14} strokeWidth={1.25} />
        Reset
      </button>
    </div>
  );
}
