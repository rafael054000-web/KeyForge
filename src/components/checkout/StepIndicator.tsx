import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-center gap-2 text-[13px]" aria-label="Checkout progress">
      {steps.map((label, i) => (
        <li key={label} className="flex items-center gap-2" aria-current={i === current ? "step" : undefined}>
          <span
            className={cn(
              "flex h-6 w-6 items-center justify-center rounded-full border font-mono text-[11px] transition-colors",
              i < current && "border-ink bg-ink text-paper",
              i === current && "border-accent-strong bg-accent-soft text-ink",
              i > current && "border-line text-ink-3",
            )}
          >
            {i < current ? <Check size={12} strokeWidth={1.75} /> : i + 1}
          </span>
          <span className={cn("hidden sm:inline", i === current ? "text-ink" : "text-ink-3")}>{label}</span>
          {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-line sm:w-10" />}
        </li>
      ))}
    </ol>
  );
}
