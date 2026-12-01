import { cn } from "@/lib/cn";

export function Swatch({ background, className }: { background: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("block shrink-0 rounded-[5px] border border-ink/10", className)}
      style={{ background }}
    />
  );
}
