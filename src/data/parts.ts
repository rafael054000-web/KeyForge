import type { MaterialSpec, PartCatalog } from "@/types/keyboard";

/* ---------- Shared material presets ---------- */

const anodized = (color: string): MaterialSpec => ({ color, roughness: 0.38, metalness: 0.75 });
const pbt = (color: string): MaterialSpec => ({ color, roughness: 0.82, metalness: 0 });
const foam = (color: string): MaterialSpec => ({ color, roughness: 1, metalness: 0 });
/** Glass-clear polycarbonate: near-zero roughness keeps it sharp, not frosted. */
const clearPlastic = (color: string, transmission = 1): MaterialSpec => ({
  color,
  roughness: 0.03,
  metalness: 0,
  transmission,
});

const metalSwatch = (a: string, b: string) => `linear-gradient(135deg, ${a} 0%, ${b} 55%, ${a} 100%)`;

export const PARTS: PartCatalog = {
  keycaps: {
    id: "keycaps",
    label: "Keycaps",
    summary: "Double-shot PBT in a sculpted cherry profile.",
    options: [
      {
        id: "graphite-mustard",
        name: "Graphite Mustard",
        description: "Charcoal alphas, slate modifiers and mustard accents.",
        tags: ["PBT", "Cherry profile", "Gold legends"],
        swatch: "linear-gradient(135deg, #3a3a3c 0 45%, #6b6b6e 45% 75%, #e9b93c 75%)",
        visual: {
          alpha: pbt("#5c5d60"),
          modifier: pbt("#2b2b2d"),
          accent: pbt("#e3b03a"),
          legend: "#d9b45a",
          accentLegend: "#3a2c10",
        },
      },
      {
        id: "cream-ember",
        name: "Cream Ember",
        description: "Warm cream alphas with sand modifiers and an ember accent.",
        tags: ["PBT", "Cherry profile", "Dye-sub"],
        swatch: "linear-gradient(135deg, #f4efe4 0 45%, #d8cfbf 45% 75%, #ee9a5c 75%)",
        visual: {
          alpha: pbt("#f2ede2"),
          modifier: pbt("#d6cdbd"),
          accent: pbt("#ec955a"),
          legend: "#5a5146",
          accentLegend: "#fff6ec",
        },
      },
      {
        id: "fog",
        name: "Fog",
        description: "Layered cool greys with a single sunflower accent.",
        tags: ["PBT", "Cherry profile", "Dye-sub"],
        swatch: "linear-gradient(135deg, #e6e6e3 0 45%, #b7b7b3 45% 75%, #f1cd57 75%)",
        visual: {
          alpha: pbt("#e4e4e0"),
          modifier: pbt("#b5b5b0"),
          accent: pbt("#efca52"),
          legend: "#55554f",
          accentLegend: "#3b3214",
        },
      },
      {
        id: "white-blue",
        name: "Arctic",
        description: "Clean white set with soft blue modifiers.",
        tags: ["PBT", "Cherry profile", "Dye-sub"],
        swatch: "linear-gradient(135deg, #f7f8f9 0 45%, #cfdbe6 45% 75%, #8fb3d3 75%)",
        visual: {
          alpha: pbt("#f5f6f7"),
          modifier: pbt("#cdd9e4"),
          accent: pbt("#8cb0d0"),
          legend: "#5b6b7a",
          accentLegend: "#ffffff",
        },
      },
    ],
  },

  switches: {
    id: "switches",
    label: "Switches",
    summary: "Five-pin mechanical switches, hot-swappable.",
    options: [
      {
        id: "crystal-linear",
        name: "Crystal Linear",
        description: "Smooth, factory-lubed linear with a fully clear housing.",
        tags: ["Linear", "45 g", "Clear housing"],
        swatch: "radial-gradient(circle at 50% 40%, #f2cf5b 0 18%, #eef3f6 19% 60%, #d7dde2 61%)",
        visual: {
          topHousing: clearPlastic("#f4f7fa"),
          bottomHousing: clearPlastic("#eef2f5", 0.96),
          stem: { color: "#e8b93a", roughness: 0.35, metalness: 0 },
        },
      },
      {
        id: "amber-tactile",
        name: "Amber Tactile",
        description: "Rounded tactile bump, smoked housing, deeper sound.",
        tags: ["Tactile", "62 g", "Smoked housing"],
        swatch: "radial-gradient(circle at 50% 40%, #e8743a 0 18%, #c9c2b8 19% 60%, #a59d92 61%)",
        visual: {
          topHousing: clearPlastic("#d6cdc0", 0.95),
          bottomHousing: clearPlastic("#c8bcae", 0.92),
          stem: { color: "#e2703a", roughness: 0.35, metalness: 0 },
        },
      },
      {
        id: "milk-silent",
        name: "Milk Silent",
        description: "Dampened linear with a milky diffused housing.",
        tags: ["Silent linear", "50 g", "Milky housing"],
        swatch: "radial-gradient(circle at 50% 40%, #ffffff 0 18%, #ece8e1 19% 60%, #d9d3c9 61%)",
        visual: {
          topHousing: { color: "#f3f0ea", roughness: 0.45, metalness: 0, transmission: 0.35 },
          bottomHousing: { color: "#ebe6dd", roughness: 0.5, metalness: 0, transmission: 0.25 },
          stem: { color: "#fbfaf7", roughness: 0.4, metalness: 0 },
        },
      },
    ],
  },

  knob: {
    id: "knob",
    label: "Knob",
    summary: "Rotary encoder for volume, layers or scrolling.",
    options: [
      {
        id: "aluminum",
        name: "Knurled Aluminum",
        description: "CNC knurled knob matched to the case finish.",
        tags: ["Encoder", "Aluminum"],
        swatch: metalSwatch("#9a9a98", "#e4e4e1"),
        visual: { material: { color: "#c8c8c6", roughness: 0.3, metalness: 0.9 } },
      },
      {
        id: "brass",
        name: "Brass",
        description: "Solid brass knob that ages into a soft patina.",
        tags: ["Encoder", "Brass"],
        swatch: metalSwatch("#a8823a", "#e9cc85"),
        visual: { material: { color: "#d4ad5c", roughness: 0.28, metalness: 1 } },
      },
      {
        id: "none",
        name: "No knob",
        description: "Replaces the encoder with a regular key.",
        tags: ["Extra key"],
        swatch: "repeating-linear-gradient(45deg, #ece9e3 0 6px, #f7f5f0 6px 12px)",
        visual: null,
      },
    ],
  },

  topCase: {
    id: "topCase",
    label: "Top case",
    summary: "Machined frame that surrounds the plate assembly.",
    options: [
      {
        id: "black",
        name: "Anodized Black",
        description: "Bead-blasted 6063 aluminum, deep matte black.",
        tags: ["Aluminum", "Bead-blasted"],
        swatch: metalSwatch("#1d1d1f", "#4a4a4d"),
        visual: { material: anodized("#232325") },
      },
      {
        id: "silver",
        name: "Silver",
        description: "Clear anodized aluminum with a satin finish.",
        tags: ["Aluminum", "Satin"],
        swatch: metalSwatch("#a9a9a7", "#ececea"),
        visual: { material: anodized("#cfcfcc") },
      },
      {
        id: "sand",
        name: "Sand",
        description: "Warm off-white anodization, soft to the touch.",
        tags: ["Aluminum", "Matte"],
        swatch: metalSwatch("#d8cfbf", "#f4efe6"),
        visual: { material: { color: "#e6dfd2", roughness: 0.55, metalness: 0.35 } },
      },
      {
        id: "ember",
        name: "Ember",
        description: "Light orange anodization for a bolder statement.",
        tags: ["Aluminum", "Matte"],
        swatch: metalSwatch("#e3925a", "#f6c79f"),
        visual: { material: { color: "#eda56f", roughness: 0.5, metalness: 0.4 } },
      },
    ],
  },

  gaskets: {
    id: "gaskets",
    label: "Gaskets",
    summary: "Isolate the plate from the case for a softer, deeper sound.",
    options: [
      {
        id: "poron-strip",
        name: "Poron Strips",
        description: "Classic adhesive strips on every plate tab.",
        tags: ["Poron", "Medium flex"],
        swatch: "linear-gradient(135deg, #f0b07a, #f6cfa9)",
        visual: { material: foam("#efad78"), style: "strip" },
      },
      {
        id: "silicone-sock",
        name: "Silicone Socks",
        description: "Wrap-around silicone sleeves for the softest bottom-out.",
        tags: ["Silicone", "High flex"],
        swatch: "linear-gradient(135deg, #e9e7e2, #ffffff)",
        visual: { material: { color: "#f1efea", roughness: 0.6, metalness: 0, transmission: 0.2 }, style: "sock" },
      },
      {
        id: "silicone-ball",
        name: "Silicone Balls",
        description: "Point-contact balls between case halves. Firmer feel.",
        tags: ["Silicone", "Low flex"],
        swatch: "radial-gradient(circle, #8f8f8b 0 30%, #c9c7c1 31%)",
        visual: { material: { color: "#3b3b3a", roughness: 0.7, metalness: 0 }, style: "ball" },
      },
    ],
  },

  plate: {
    id: "plate",
    label: "Plate",
    summary: "Holds the switches in place and shapes the typing feel.",
    options: [
      {
        id: "aluminum",
        name: "Aluminum",
        description: "Balanced stiffness with a crisp, neutral sound.",
        tags: ["Aluminum", "1.5 mm", "Flex cuts"],
        swatch: metalSwatch("#b9b9b6", "#eeeeec"),
        visual: { material: { color: "#d2d2cf", roughness: 0.3, metalness: 0.85 }, flexCuts: true },
      },
      {
        id: "brass",
        name: "Brass",
        description: "Dense and stiff, for a sharp and high-pitched sound.",
        tags: ["Brass", "1.5 mm", "Rigid"],
        swatch: metalSwatch("#b38c42", "#efd38f"),
        visual: { material: { color: "#d6b15e", roughness: 0.26, metalness: 1 }, flexCuts: false },
      },
      {
        id: "polycarbonate",
        name: "Polycarbonate",
        description: "Flexible and frosted. Bouncy, muted, deep.",
        tags: ["PC", "1.5 mm", "High flex"],
        swatch: "linear-gradient(135deg, #f3f5f6, #dfe4e7)",
        visual: { material: { color: "#f2f4f5", roughness: 0.35, metalness: 0, transmission: 0.8 }, flexCuts: true },
      },
      {
        id: "fr4",
        name: "FR4",
        description: "Fiberglass composite, between aluminum and PC.",
        tags: ["FR4", "1.6 mm"],
        swatch: "linear-gradient(135deg, #1f2020, #3a3b3b)",
        visual: { material: { color: "#262727", roughness: 0.65, metalness: 0.05 }, flexCuts: true },
      },
    ],
  },

  plateFoam: {
    id: "plateFoam",
    label: "Plate foam",
    summary: "Fills the gap between plate and PCB to remove hollowness.",
    options: [
      {
        id: "poron",
        name: "Poron",
        description: "Dense foam that tightens up the sound.",
        tags: ["Poron", "3.5 mm"],
        swatch: "linear-gradient(135deg, #2c2c2c, #4b4b4b)",
        visual: { material: foam("#2f2f30") },
      },
      {
        id: "pe",
        name: "PE Foam",
        description: "Light foam for a poppier, 'marbly' sound.",
        tags: ["PE", "3.5 mm"],
        swatch: "linear-gradient(135deg, #f6f6f4, #e2e2df)",
        visual: { material: foam("#efefec") },
      },
      {
        id: "none",
        name: "None",
        description: "Raw sound, maximum flex.",
        tags: ["No foam"],
        swatch: "repeating-linear-gradient(45deg, #ece9e3 0 6px, #f7f5f0 6px 12px)",
        visual: null,
      },
    ],
  },

  pcbFoam: {
    id: "pcbFoam",
    label: "Switch pad",
    summary: "Thin sheet under the switches that adds 'thock'.",
    options: [
      {
        id: "ixpe",
        name: "IXPE",
        description: "Polyethylene pad for a creamy, poppy sound.",
        tags: ["IXPE", "0.5 mm"],
        swatch: "linear-gradient(135deg, #fafaf8, #e8e8e4)",
        visual: { material: foam("#f3f3f0") },
      },
      {
        id: "pet",
        name: "PET Film",
        description: "Amber film that sharpens the upstroke.",
        tags: ["PET", "0.2 mm"],
        swatch: "linear-gradient(135deg, #f1c27a, #e8a958)",
        visual: { material: { color: "#e9b46a", roughness: 0.3, metalness: 0, transmission: 0.55 } },
      },
      {
        id: "none",
        name: "None",
        description: "Leave the PCB bare.",
        tags: ["No pad"],
        swatch: "repeating-linear-gradient(45deg, #ece9e3 0 6px, #f7f5f0 6px 12px)",
        visual: null,
      },
    ],
  },

  pcb: {
    id: "pcb",
    label: "PCB",
    summary: "Hot-swap circuit board with south-facing sockets.",
    options: [
      {
        id: "black",
        name: "Matte Black",
        description: "Black soldermask, 1.6 mm, hot-swap sockets.",
        tags: ["Hot-swap", "1.6 mm", "QMK/VIA"],
        swatch: "linear-gradient(135deg, #1b1c1c, #333535)",
        visual: { soldermask: "#1d1e1e", trace: "#2c2e2e", flexCuts: false },
      },
      {
        id: "white",
        name: "White",
        description: "White soldermask, hot-swap sockets.",
        tags: ["Hot-swap", "1.6 mm", "QMK/VIA"],
        swatch: "linear-gradient(135deg, #f4f4f2, #dededa)",
        visual: { soldermask: "#ededea", trace: "#dcdcd8", flexCuts: false },
      },
      {
        id: "flex",
        name: "Flex-cut Black",
        description: "1.2 mm board with relief cuts for extra flex.",
        tags: ["Hot-swap", "1.2 mm", "Flex cuts"],
        swatch: "repeating-linear-gradient(0deg, #1d1e1e 0 8px, #3a3c3c 8px 9px)",
        visual: { soldermask: "#1d1e1e", trace: "#2c2e2e", flexCuts: true },
      },
    ],
  },

  caseFoam: {
    id: "caseFoam",
    label: "Case foam",
    summary: "Absorbs resonance inside the bottom case.",
    options: [
      {
        id: "silicone",
        name: "Silicone",
        description: "Heavy silicone bed for the deepest sound.",
        tags: ["Silicone", "4 mm"],
        swatch: "linear-gradient(135deg, #9d9d99, #c4c4bf)",
        visual: { material: { color: "#a9a9a4", roughness: 0.8, metalness: 0 } },
      },
      {
        id: "eva",
        name: "EVA",
        description: "Light closed-cell foam, neutral tone.",
        tags: ["EVA", "4 mm"],
        swatch: "linear-gradient(135deg, #222222, #3c3c3c)",
        visual: { material: foam("#2a2a2a") },
      },
      {
        id: "none",
        name: "None",
        description: "Empty case for a louder, livelier sound.",
        tags: ["No foam"],
        swatch: "repeating-linear-gradient(45deg, #ece9e3 0 6px, #f7f5f0 6px 12px)",
        visual: null,
      },
    ],
  },

  bottomCase: {
    id: "bottomCase",
    label: "Bottom case",
    summary: "Houses the internals and sets the typing angle.",
    options: [
      {
        id: "black",
        name: "Anodized Black",
        description: "Matches the black top for a monolithic look.",
        tags: ["Aluminum", "Bead-blasted"],
        swatch: metalSwatch("#1d1d1f", "#4a4a4d"),
        visual: { material: anodized("#232325") },
      },
      {
        id: "silver",
        name: "Silver",
        description: "Clear anodized aluminum with a satin finish.",
        tags: ["Aluminum", "Satin"],
        swatch: metalSwatch("#a9a9a7", "#ececea"),
        visual: { material: anodized("#cfcfcc") },
      },
      {
        id: "sand",
        name: "Sand",
        description: "Warm off-white anodization.",
        tags: ["Aluminum", "Matte"],
        swatch: metalSwatch("#d8cfbf", "#f4efe6"),
        visual: { material: { color: "#e6dfd2", roughness: 0.55, metalness: 0.35 } },
      },
      {
        id: "frosted",
        name: "Frosted PC",
        description: "Translucent polycarbonate that diffuses RGB.",
        tags: ["Polycarbonate", "Frosted"],
        swatch: "linear-gradient(135deg, #f4f6f7, #dde3e6)",
        visual: { material: { color: "#f1f4f5", roughness: 0.4, metalness: 0, transmission: 0.75 } },
      },
    ],
  },
};

export const CATEGORY_ORDER = Object.keys(PARTS) as (keyof PartCatalog)[];
