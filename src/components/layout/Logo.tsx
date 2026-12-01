import Link from "next/link";

/** Wordmark with a stacked-layers glyph. */
export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="KeyForge home">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden className="text-ink">
        <rect x="3" y="3" width="16" height="4" rx="1" stroke="currentColor" strokeWidth="1.1" />
        <rect x="3" y="9" width="16" height="4" rx="1" stroke="currentColor" strokeWidth="1.1" />
        <rect x="3" y="15" width="16" height="4" rx="1" className="fill-accent stroke-accent-strong" strokeWidth="1.1" />
      </svg>
      <span className="text-[17px] font-light tracking-tight">
        Key<span className="font-normal">Forge</span>
      </span>
    </Link>
  );
}
