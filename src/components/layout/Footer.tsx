import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Logo } from "./Logo";

const COLUMNS = [
  { title: "Shop", links: [{ label: "All builds", href: "/shop/" }, { label: "Configurator", href: "/configure/" }] },
  { title: "Account", links: [{ label: "Orders", href: "/orders/" }, { label: "Checkout", href: "/checkout/" }] },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="max-w-sm space-y-4">
          <Logo />
          <p className="text-sm leading-relaxed text-ink-3">
            Custom 75% keyboards, configured layer by layer. A frontend portfolio project — every product and order on
            this site is simulated.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title} className="space-y-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-3">{col.title}</h3>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-ink-2 transition-colors hover:text-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <Container className="flex flex-col justify-between gap-2 border-t border-line py-5 text-xs text-ink-3 md:flex-row">
        <span>© {new Date().getFullYear()} KeyForge — portfolio demo</span>
        <span className="font-mono">Built with Next.js · React Three Fiber</span>
      </Container>
    </footer>
  );
}
