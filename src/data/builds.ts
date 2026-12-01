import type { Build } from "@/types/commerce";
import type { KeyboardConfig } from "@/types/keyboard";

export const DEFAULT_CONFIG: KeyboardConfig = {
  keycaps: "graphite-mustard",
  switches: "crystal-linear",
  knob: "aluminum",
  topCase: "black",
  gaskets: "poron-strip",
  plate: "polycarbonate",
  plateFoam: "poron",
  pcb: "black",
  pcbFoam: "ixpe",
  caseFoam: "silicone",
  bottomCase: "black",
};

export const BUILDS: Build[] = [
  {
    slug: "halcyon-75",
    name: "Halcyon 75",
    tagline: "Graphite and mustard. Deep, muted, focused.",
    description:
      "Our signature build. A bead-blasted black chassis, a polycarbonate plate on Poron gaskets and crystal linears for a deep, rounded sound.",
    price: 289,
    config: DEFAULT_CONFIG,
    highlights: ["Gasket mount", "Polycarbonate plate", "Crystal Linear switches"],
  },
  {
    slug: "dune-75",
    name: "Dune 75",
    tagline: "Warm sand, brass and cream. Crisp and bright.",
    description:
      "A sand-anodized case with a brass plate and amber tactiles. Sharper, more defined, and unmistakably warm.",
    price: 329,
    config: {
      keycaps: "cream-ember",
      switches: "amber-tactile",
      knob: "brass",
      topCase: "sand",
      gaskets: "silicone-sock",
      plate: "brass",
      plateFoam: "pe",
      pcb: "white",
      pcbFoam: "pet",
      caseFoam: "silicone",
      bottomCase: "sand",
    },
    highlights: ["Brass plate", "Amber Tactile switches", "Silicone socks"],
  },
  {
    slug: "nimbus-75",
    name: "Nimbus 75",
    tagline: "Silver and fog. Soft, quiet, airy.",
    description:
      "Satin silver over a frosted polycarbonate bottom, an aluminum plate and silent switches for late-night typing.",
    price: 299,
    config: {
      keycaps: "fog",
      switches: "milk-silent",
      knob: "none",
      topCase: "silver",
      gaskets: "silicone-ball",
      plate: "aluminum",
      plateFoam: "poron",
      pcb: "flex",
      pcbFoam: "ixpe",
      caseFoam: "eva",
      bottomCase: "frosted",
    },
    highlights: ["Frosted bottom", "Milk Silent switches", "Flex-cut PCB"],
  },
];

/** Price used for builds created from scratch in the configurator. */
export const CUSTOM_BUILD_PRICE = 309;

export const getBuild = (slug: string) => BUILDS.find((b) => b.slug === slug);
