"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { SwitchSpec } from "@/types/keyboard";
import { getStabilizerHousingGeometry, getSwitchGeometries, mergeSolid } from "../geometry/switch";
import { needsStabilizer, stabilizerOffset, type KeyDef } from "../layout";
import { usePartMaterial } from "../materials";
import { Instances } from "./Instances";

const SPRING = { color: "#d9d9d6", roughness: 0.25, metalness: 1 };
const PIN = { color: "#c99a5a", roughness: 0.3, metalness: 1 };
const STAB = { color: "#1c1c1d", roughness: 0.55, metalness: 0 };
const WIRE = { color: "#9a9a98", roughness: 0.3, metalness: 1 };

export function Switches({ keys, spec }: { keys: KeyDef[]; spec: SwitchSpec }) {
  const geo = getSwitchGeometries();
  const top = usePartMaterial(spec.topHousing, "switches");
  const bottom = usePartMaterial(spec.bottomHousing, "switches");
  const stem = usePartMaterial(spec.stem, "switches");
  const spring = usePartMaterial(SPRING, "switches");
  const pins = usePartMaterial(PIN, "switches");
  const stab = usePartMaterial(STAB, "switches");
  const wire = usePartMaterial(WIRE, "switches");

  const switchPositions = useMemo(() => keys.map((k) => [k.x, 0, k.z] as [number, number, number]), [keys]);

  const { stabPositions, wires } = useMemo(() => {
    const stabKeys = keys.filter(needsStabilizer);
    const stabPositions = stabKeys.flatMap((k) => {
      const s = stabilizerOffset(k);
      return [
        [k.x - s, 0, k.z + 0.03],
        [k.x + s, 0, k.z + 0.03],
      ] as Array<[number, number, number]>;
    });
    const wireParts = stabKeys.flatMap((k) => {
      const s = stabilizerOffset(k);
      const bar = new THREE.BoxGeometry(s * 2, 0.025, 0.025).translate(k.x, -0.16, k.z + 0.36);
      const left = new THREE.BoxGeometry(0.025, 0.025, 0.3).translate(k.x - s, -0.16, k.z + 0.22);
      const right = new THREE.BoxGeometry(0.025, 0.025, 0.3).translate(k.x + s, -0.16, k.z + 0.22);
      return [bar, left, right];
    });
    return { stabPositions, wires: wireParts.length ? mergeSolid(wireParts) : null };
  }, [keys]);

  const stabGeometry = useMemo(() => getStabilizerHousingGeometry(), []);

  return (
    <group>
      <Instances geometry={geo.bottomHousing} material={bottom} positions={switchPositions} />
      <Instances geometry={geo.topHousing} material={top} positions={switchPositions} />
      <Instances geometry={geo.stem} material={stem} positions={switchPositions} />
      <Instances geometry={geo.spring} material={spring} positions={switchPositions} />
      <Instances geometry={geo.pins} material={pins} positions={switchPositions} />
      <Instances geometry={stabGeometry} material={stab} positions={stabPositions} />
      {wires && <mesh geometry={wires} material={wire} />}
    </group>
  );
}
