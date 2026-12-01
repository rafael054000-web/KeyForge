import { BUILDS, CUSTOM_BUILD_PRICE } from "@/data/builds";
import type { KeyboardConfig } from "@/types/keyboard";

const sameConfig = (a: KeyboardConfig, b: KeyboardConfig) =>
  (Object.keys(a) as (keyof KeyboardConfig)[]).every((k) => a[k] === b[k]);

/** Names and prices a configuration for the cart: presets keep their identity until modified. */
export function describeBuild(config: KeyboardConfig, baseName: string) {
  const preset = BUILDS.find((b) => b.name === baseName);
  if (preset && sameConfig(preset.config, config)) {
    return { name: preset.name, price: preset.price, slug: preset.slug };
  }
  if (preset) return { name: `${preset.name} — custom`, price: preset.price + 20, slug: preset.slug };
  return { name: "Custom 75", price: CUSTOM_BUILD_PRICE };
}
