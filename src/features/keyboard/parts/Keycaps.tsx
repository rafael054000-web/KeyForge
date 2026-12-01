"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { KeycapColorway } from "@/types/keyboard";
import { DIM } from "../dimensions";
import { getKeycapGeometry } from "../geometry/keycap";
import { createLegendGeometry, paintLegendAtlas } from "../geometry/legends";
import type { KeyDef, KeyRole } from "../layout";
import { usePartMaterial } from "../materials";

const ROLES: KeyRole[] = ["alpha", "modifier", "accent"];

/** Merges all keycaps of one role into a single mesh: 3 draw calls for the whole set. */
function useMergedKeycaps(keys: KeyDef[]) {
  return useMemo(() => {
    const byRole = {} as Record<KeyRole, THREE.BufferGeometry | null>;
    for (const role of ROLES) {
      const parts = keys
        .filter((k) => k.role === role)
        .map((k) => getKeycapGeometry(k.width, k.row).clone().translate(k.x, DIM.keycapY, k.z));
      byRole[role] = parts.length ? mergeGeometries(parts) : null;
    }
    return byRole;
  }, [keys]);
}

export function Keycaps({ keys, colorway }: { keys: KeyDef[]; colorway: KeycapColorway }) {
  const merged = useMergedKeycaps(keys);
  const alpha = usePartMaterial(colorway.alpha, "keycaps");
  const modifier = usePartMaterial(colorway.modifier, "keycaps");
  const accent = usePartMaterial(colorway.accent, "keycaps");
  const materials: Record<KeyRole, THREE.Material> = { alpha, modifier, accent };

  const atlas = useMemo(() => createLegendGeometry(keys, DIM.keycapY), [keys]);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(document.createElement("canvas"));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);

  useEffect(() => {
    paintLegendAtlas(atlas, (k) => (k.role === "accent" ? colorway.accentLegend : colorway.legend), texture.image);
    texture.needsUpdate = true;
  }, [atlas, colorway, texture]);

  useEffect(
    () => () => {
      texture.dispose();
      Object.values(merged).forEach((g) => g?.dispose());
      atlas.geometry.dispose();
    },
    [texture, merged, atlas],
  );

  return (
    <group>
      {ROLES.map((role) =>
        merged[role] ? <mesh key={role} geometry={merged[role]} material={materials[role]} castShadow /> : null,
      )}
      <mesh geometry={atlas.geometry} renderOrder={1}>
        <meshBasicMaterial map={texture} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} toneMapped={false} />
      </mesh>
    </group>
  );
}
