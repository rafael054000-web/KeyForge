import { PARTS } from "@/data/parts";
import type { CategoryId, KeyboardConfig, PartOption, PartVisuals } from "@/types/keyboard";

/** Returns the selected option of a category, falling back to the first option. */
export function getOption<C extends CategoryId>(config: KeyboardConfig, category: C): PartOption<C> {
  const options = PARTS[category].options as PartOption<C>[];
  return options.find((o) => o.id === config[category]) ?? options[0];
}

/** Resolves a config into the visual payload consumed by the 3D scene. */
export function resolveVisuals(config: KeyboardConfig): PartVisuals {
  return {
    keycaps: getOption(config, "keycaps").visual,
    switches: getOption(config, "switches").visual,
    knob: getOption(config, "knob").visual,
    topCase: getOption(config, "topCase").visual,
    gaskets: getOption(config, "gaskets").visual,
    plate: getOption(config, "plate").visual,
    plateFoam: getOption(config, "plateFoam").visual,
    pcbFoam: getOption(config, "pcbFoam").visual,
    pcb: getOption(config, "pcb").visual,
    caseFoam: getOption(config, "caseFoam").visual,
    bottomCase: getOption(config, "bottomCase").visual,
  };
}

/** True when the category is set to an option that removes the part. */
export const isRemoved = (config: KeyboardConfig, category: CategoryId) =>
  getOption(config, category).visual === null;
