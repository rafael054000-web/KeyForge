"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useViewStore } from "@/store/view-store";
import type { CategoryId, MaterialSpec } from "@/types/keyboard";

const HOVER_EMISSIVE = new THREE.Color("#ff9a4d");

/** Applies a renderer-agnostic spec to a physical material in place. */
export function applySpec(material: THREE.MeshPhysicalMaterial, spec: MaterialSpec) {
  material.color.set(spec.color);
  material.roughness = spec.roughness;
  material.metalness = spec.metalness;
  material.transmission = spec.transmission ?? 0;
  material.thickness = spec.transmission ? 0.35 : 0;
  material.ior = 1.48;
  material.clearcoat = spec.clearcoat ?? 0;
  material.opacity = spec.opacity ?? 1;
  material.transparent = (spec.opacity ?? 1) < 1;
  material.needsUpdate = true;
}

/**
 * One material instance per part, kept in sync with its spec and glowing softly
 * while its category is hovered or selected in the configurator.
 */
export function usePartMaterial(spec: MaterialSpec | null | undefined, category: CategoryId) {
  const material = useMemo(() => new THREE.MeshPhysicalMaterial({ envMapIntensity: 1 }), []);
  const hovered = useViewStore((s) => s.hovered === category);
  const selected = useViewStore((s) => s.selected === category);

  useEffect(() => {
    if (spec) applySpec(material, spec);
  }, [material, spec]);

  useEffect(() => {
    material.emissive.copy(HOVER_EMISSIVE);
    material.emissiveIntensity = hovered ? 0.22 : selected ? 0.1 : 0;
  }, [material, hovered, selected]);

  useEffect(() => () => material.dispose(), [material]);
  return material;
}
