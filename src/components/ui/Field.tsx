import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function Field({ label, error, id, className, ...props }: FieldProps) {
  const inputId = id ?? props.name;
  return (
    <label htmlFor={inputId} className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-[13px] text-ink-2">{label}</span>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={cn(
          "h-11 rounded-md border bg-surface px-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3/70 focus:border-ink-3",
          error ? "border-danger" : "border-line",
        )}
        {...props}
      />
      {error && <span className="text-xs text-danger">{error}</span>}
    </label>
  );
}
