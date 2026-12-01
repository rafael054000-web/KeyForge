import type { Metadata } from "next";
import { Suspense } from "react";
import { Configurator } from "@/components/configurator/Configurator";

export const metadata: Metadata = {
  title: "Configurator",
  description: "Build your KeyForge 75 in 3D. Change keycaps, switches, plate, PCB, foams, gaskets and case.",
};

export default function ConfigurePage() {
  return (
    <Suspense>
      <Configurator />
    </Suspense>
  );
}
