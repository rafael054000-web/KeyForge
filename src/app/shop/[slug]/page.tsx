import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductView } from "@/components/shop/ProductView";
import { BUILDS, getBuild } from "@/data/builds";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return BUILDS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const build = getBuild((await params).slug);
  return build ? { title: build.name, description: build.tagline } : {};
}

export default async function ProductPage({ params }: Props) {
  const build = getBuild((await params).slug);
  if (!build) notFound();
  return <ProductView build={build} />;
}
