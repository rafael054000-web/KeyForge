/** Every configurable part of the keyboard. Order matches the physical stack, top to bottom. */
export const CATEGORY_IDS = [
  "keycaps",
  "switches",
  "knob",
  "topCase",
  "gaskets",
  "plate",
  "plateFoam",
  "pcbFoam",
  "pcb",
  "caseFoam",
  "bottomCase",
] as const;

export type CategoryId = (typeof CATEGORY_IDS)[number];

/** A full build: one selected option id per category. */
export type KeyboardConfig = Record<CategoryId, string>;

/** Physically based material description, renderer-agnostic. */
export interface MaterialSpec {
  color: string;
  roughness: number;
  metalness: number;
  /** 0..1 — glass-like see-through (expensive, use sparingly). */
  transmission?: number;
  opacity?: number;
  clearcoat?: number;
}

export interface KeycapColorway {
  alpha: MaterialSpec;
  modifier: MaterialSpec;
  accent: MaterialSpec;
  legend: string;
  accentLegend: string;
}

export interface SwitchSpec {
  topHousing: MaterialSpec;
  bottomHousing: MaterialSpec;
  stem: MaterialSpec;
}

/** Geometry/visual payload per category. Keeps data free of three.js objects. */
export interface PartVisuals {
  keycaps: KeycapColorway;
  switches: SwitchSpec;
  knob: { material: MaterialSpec } | null;
  topCase: { material: MaterialSpec };
  gaskets: { material: MaterialSpec; style: "strip" | "sock" | "ball" };
  plate: { material: MaterialSpec; flexCuts: boolean };
  plateFoam: { material: MaterialSpec } | null;
  pcb: { soldermask: string; trace: string; flexCuts: boolean };
  pcbFoam: { material: MaterialSpec } | null;
  caseFoam: { material: MaterialSpec } | null;
  bottomCase: { material: MaterialSpec };
}

export interface PartOption<C extends CategoryId = CategoryId> {
  id: string;
  name: string;
  description: string;
  /** Short spec tags shown on the option card. */
  tags: string[];
  /** CSS background used for the option swatch. */
  swatch: string;
  visual: PartVisuals[C];
}

export interface Category<C extends CategoryId = CategoryId> {
  id: C;
  label: string;
  /** One-line explanation of what the part does. */
  summary: string;
  options: PartOption<C>[];
}

export type PartCatalog = { [C in CategoryId]: Category<C> };
