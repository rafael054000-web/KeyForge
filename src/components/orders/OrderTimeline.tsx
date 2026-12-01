"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";
import { ORDER_STAGES, STAGE_INTERVAL_MS } from "@/data/checkout";
import { cn } from "@/lib/cn";

/** Simulated fulfilment: one stage unlocks every few seconds after the order is placed. */
export function OrderTimeline({ createdAt }: { createdAt: number }) {
  const [now, setNow] = useState(() => Date.now());
  const reached = Math.min(Math.floor((now - createdAt) / STAGE_INTERVAL_MS), ORDER_STAGES.length - 1);

  useEffect(() => {
    if (reached >= ORDER_STAGES.length - 1) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [reached]);

  return (
    <ol className="relative space-y-6">
      {ORDER_STAGES.map((stage, i) => {
        const done = i <= reached;
        const current = i === reached;
        return (
          <li key={stage.id} className="relative flex gap-4">
            {i < ORDER_STAGES.length - 1 && (
              <span className={cn("absolute left-[11px] top-7 h-[calc(100%-4px)] w-px", i < reached ? "bg-ink" : "bg-line")} />
            )}
            <span
              className={cn(
                "relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-500",
                done ? "border-ink bg-ink text-paper" : "border-line bg-paper",
                current && "ring-4 ring-accent-soft",
              )}
            >
              {done && <Check size={12} strokeWidth={1.75} />}
            </span>
            <div>
              <p className={cn("text-[15px]", done ? "text-ink" : "text-ink-3")}>{stage.label}</p>
              <p className="text-sm text-ink-3">{stage.detail}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
