import { LAYOUT_DEPTH, LAYOUT_WIDTH } from "./layout";

/**
 * Physical dimensions in keyboard units (1u = 19.05 mm), Y up.
 * Assembled heights use the top surface of the plate as Y = 0.
 * Values are plausible approximations, not manufacturing data.
 */
export const DIM = {
  case: {
    width: LAYOUT_WIDTH + 1.1,
    depth: LAYOUT_DEPTH + 1.2,
    radius: 0.34,
    opening: { width: LAYOUT_WIDTH + 0.22, depth: LAYOUT_DEPTH + 0.22, radius: 0.1 },
    topY: 0.18,
    topHeight: 0.62,
    wallThickness: 0.32,
    bottomWallHeight: 0.48,
    floorThickness: 0.16,
  },
  plate: {
    width: LAYOUT_WIDTH + 0.3,
    depth: LAYOUT_DEPTH + 0.3,
    thickness: 0.08,
    switchCutout: 0.735,
    tab: { width: 0.9, length: 0.16 },
  },
  plateFoam: { inset: 0.1, thickness: 0.17, topY: -0.085 },
  switchPad: { thickness: 0.014, topY: -0.252 },
  pcb: { inset: 0.075, thickness: 0.084, topY: -0.27 },
  caseFoam: { thickness: 0.22, topY: -0.7 },
  keycapY: 0.42,
} as const;

/** Gasket tab positions on the plate edge: [x, z, side]. */
export const GASKET_TABS: Array<{ x: number; z: number; axis: "x" | "z" }> = [
  ...[-6, -2, 2, 6].flatMap((x) => [
    { x, z: -DIM.plate.depth / 2, axis: "z" as const },
    { x, z: DIM.plate.depth / 2, axis: "z" as const },
  ]),
  { x: -DIM.plate.width / 2, z: 0, axis: "x" },
  { x: DIM.plate.width / 2, z: 0, axis: "x" },
];
