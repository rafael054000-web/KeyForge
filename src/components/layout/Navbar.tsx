"use client";

import { Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { useHydrated } from "@/lib/use-hydrated";
import { cartCount, useCartStore } from "@/store/cart-store";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/configure/", label: "Configure" },
  { href: "/shop/", label: "Shop" },
  { href: "/orders/", label: "Orders" },
];

export function Navbar() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const count = useCartStore((s) => cartCount(s.items));
  const openCart = useCartStore((s) => s.open);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-md">
      <nav className="mx-auto flex h-14 max-w-[1320px] items-center justify-between px-5 md:px-8" aria-label="Main">
        <Logo />
        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => {
            const active = pathname?.startsWith(link.href.slice(0, -1));
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "relative rounded-md px-3 py-1.5 text-[14px] transition-colors",
                    active ? "text-ink" : "text-ink-3 hover:text-ink",
                  )}
                >
                  {link.label}
                  {active && <span className="absolute bottom-0 left-1/2 h-px w-4 -translate-x-1/2 bg-accent-strong" />}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={openCart}
            className="relative flex h-9 w-9 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-ink/5 hover:text-ink"
            aria-label={`Open cart${hydrated && count ? `, ${count} items` : ""}`}
          >
            <ShoppingBag size={18} strokeWidth={1.25} />
            {hydrated && count > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-mono text-[10px] text-ink">
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-md text-ink-2 md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={18} strokeWidth={1.25} /> : <Menu size={18} strokeWidth={1.25} />}
          </button>
        </div>
      </nav>
      {menuOpen && (
        <ul className="border-t border-line px-5 py-3 md:hidden">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} onClick={() => setMenuOpen(false)} className="block py-2 text-[15px] text-ink-2">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
