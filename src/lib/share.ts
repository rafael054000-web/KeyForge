import { PARTS } from "@/data/parts";
import { CATEGORY_IDS, type KeyboardConfig } from "@/types/keyboard";

/**
 * Encodes a build as a compact string: one base-36 digit per category,
 * holding the index of the selected option. Example: "00000000000".
 */
export function encodeConfig(config: KeyboardConfig): string {
  return CATEGORY_IDS.map((id) => {
    const index = PARTS[id].options.findIndex((o) => o.id === config[id]);
    return Math.max(index, 0).toString(36);
  }).join("");
}

/** Decodes a build string. Returns null when the string is malformed. */
export function decodeConfig(code: string | null | undefined): KeyboardConfig | null {
  if (!code || code.length !== CATEGORY_IDS.length) return null;
  const entries = CATEGORY_IDS.map((id, i) => {
    const option = PARTS[id].options[parseInt(code[i], 36)];
    return option ? ([id, option.id] as const) : null;
  });
  if (entries.some((e) => e === null)) return null;
  return Object.fromEntries(entries as [string, string][]) as KeyboardConfig;
}
