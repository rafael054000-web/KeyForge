"use client";

import { createContext, useContext, useEffect, useMemo } from "react";
import * as THREE from "three";
import { useViewStore } from "@/store/view-store";
import type { CategoryId, MaterialSpec } from "@/types/keyboard";

/** Warm white: lifts the part without tinting dark plastics brown. */
const HIGHLIGHT_COLOR = new THREE.Color("#fff3e4");
const HOVER_INTENSITY = 0.16;
const SELECTED_INTENSITY = 0.07;
/** Higher = faster highlight fade. */
const HIGHLIGHT_SPEED = 9;

/** Disabled for off-screen renders (thumbnails) so they never pick up hover state. */
export const HighlightContext = createContext(true);

const tracked = new Set<THREE.MeshPhysicalMaterial>();

/** Eases every part's highlight towards its target. Called once per frame by the model. */
export function tickHighlights(delta: number) {
  const k = 1 - Math.exp(-HIGHLIGHT_SPEED * delta);
  for (const m of tracked) {
    const target = (m.userData.highlight as number | undefined) ?? 0;
    const next = m.emissiveIntensity + (target - m.emissiveIntensity) * k;
    m.emissiveIntensity = Math.abs(next - target) < 0.001 ? target : next;
  }
}

/** Applies a renderer-agnostic spec to a physical material in place. */
export function applySpec(material: THREE.MeshPhysicalMaterial, spec: MaterialSpec) {
  const glass = (spec.transmission ?? 0) > 0;
  material.color.set(spec.color);
  material.roughness = spec.roughness;
  material.metalness = spec.metalness;
  material.transmission = spec.transmission ?? 0;
  // Thin walls refract little, so clear parts read as glass rather than frosted blobs.
  material.thickness = glass ? 0.06 : 0;
  material.ior = 1.5;
  material.specularIntensity = 1;
  material.clearcoat = spec.clearcoat ?? (glass && spec.roughness < 0.15 ? 1 : 0);
  material.clearcoatRoughness = 0.05;
  material.opacity = spec.opacity ?? 1;
  material.transparent = (spec.opacity ?? 1) < 1;
  material.needsUpdate = true;
}

/**
 * One material per part, kept in sync with its spec. Its highlight fades in and out
 * while the category is hovered or selected.
 */
export function usePartMaterial(spec: MaterialSpec | null | undefined, category: CategoryId) {
  const highlightEnabled = useContext(HighlightContext);
  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ envMapIntensity: 1 });
    m.emissive.copy(HIGHLIGHT_COLOR);
    m.emissiveIntensity = 0;
    return m;
  }, []);
  const hovered = useViewStore((s) => s.hovered === category);
  const selected = useViewStore((s) => s.selected === category);

  useEffect(() => {
    if (spec) applySpec(material, spec);
  }, [material, spec]);

  useEffect(() => {
    material.userData.highlight = !highlightEnabled ? 0 : hovered ? HOVER_INTENSITY : selected ? SELECTED_INTENSITY : 0;
  }, [material, hovered, selected, highlightEnabled]);

  useEffect(() => {
    tracked.add(material);
    return () => {
      tracked.delete(material);
      material.dispose();
    };
  }, [material]);

  return material;
}
