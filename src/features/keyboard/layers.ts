import type { CategoryId } from "@/types/keyboard";
import { DIM } from "./dimensions";

export type LayerId = CategoryId | "feet";

export interface LayerDef {
  id: LayerId;
  /** Category opened when the layer is clicked. */
  category: CategoryId;
  /** Vertical distance added to the layer when fully exploded. */
  explodeOffset: number;
  /** Where the leader line starts, in assembled local coordinates. Omit for no callout. */
  callout?: { side: "left" | "right"; anchor: [number, number, number] };
}

const halfCase = DIM.case.width / 2;
const front = 1.2;

/** The physical stack, top to bottom. Order drives the staggered explode animation. */
export const LAYERS: LayerDef[] = [
  { id: "keycaps", category: "keycaps", explodeOffset: 11.6, callout: { side: "right", anchor: [7.6, 0.78, 2.4] } },
  { id: "knob", category: "knob", explodeOffset: 11.6, callout: { side: "right", anchor: [7.5, 0.95, -2.62] } },
  { id: "switches", category: "switches", explodeOffset: 9.9, callout: { side: "left", anchor: [-7.6, 0.25, 2.3] } },
  { id: "topCase", category: "topCase", explodeOffset: 8.1, callout: { side: "right", anchor: [halfCase, -0.1, front] } },
  { id: "gaskets", category: "gaskets", explodeOffset: 6.95, callout: { side: "right", anchor: [8.15, -0.04, 0] } },
  { id: "plate", category: "plate", explodeOffset: 6.1, callout: { side: "left", anchor: [-8.15, -0.04, front] } },
  { id: "plateFoam", category: "plateFoam", explodeOffset: 4.95, callout: { side: "left", anchor: [-8.05, -0.17, front] } },
  { id: "pcbFoam", category: "pcbFoam", explodeOffset: 3.8, callout: { side: "right", anchor: [8.0, -0.26, front] } },
  { id: "pcb", category: "pcb", explodeOffset: 2.75, callout: { side: "right", anchor: [8.0, -0.31, front] } },
  { id: "caseFoam", category: "caseFoam", explodeOffset: 1.5, callout: { side: "left", anchor: [-8.1, -0.8, front] } },
  { id: "bottomCase", category: "bottomCase", explodeOffset: 0, callout: { side: "left", anchor: [-halfCase, -0.7, front] } },
  { id: "feet", category: "bottomCase", explodeOffset: -1.0 },
];

/** Fraction of the timeline each layer waits before moving (staggered motion). */
export const STAGGER = 0.045;

/** Camera target height when assembled / exploded. */
export const FOCUS_Y = { assembled: -0.3, exploded: 5.3 };
