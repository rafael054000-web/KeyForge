import { DropSection } from "@/components/home/DropSection";
import { FeaturedBuilds } from "@/components/home/FeaturedBuilds";
import { Hero } from "@/components/home/Hero";
import { LayersSection } from "@/components/home/LayersSection";
import { ProcessSection } from "@/components/home/ProcessSection";
import { SpecStrip } from "@/components/home/SpecStrip";

export default function HomePage() {
  return (
    <>
      <Hero />
      <SpecStrip />
      <LayersSection />
      <FeaturedBuilds />
      <ProcessSection />
      <DropSection />
    </>
  );
}
