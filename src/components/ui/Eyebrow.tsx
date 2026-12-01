import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Small monospace label used above headings and on specs. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3", className)}>{children}</span>
  );
}
