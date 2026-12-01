import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { Container } from "@/components/ui/Container";

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-start justify-center gap-6">
      <span className="font-mono text-xs text-ink-3">404</span>
      <h1 className="text-6xl font-extralight tracking-tight">Missing key.</h1>
      <p className="text-ink-3">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link href="/" className={buttonStyles()}>Back home</Link>
    </Container>
  );
}
