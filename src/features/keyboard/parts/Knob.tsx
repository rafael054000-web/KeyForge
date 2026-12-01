"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { MaterialSpec } from "@/types/keyboard";
import { mergeSolid } from "../geometry/switch";
import type { KeyDef } from "../layout";
import { usePartMaterial } from "../materials";

const ENCODER = { color: "#2a2a2b", roughness: 0.6, metalness: 0.2 };

/** Lathed knob with chamfered edges and a knurled band made of fine ridges. */
function useKnobGeometry() {
  return useMemo(() => {
    const profile = [
      [0, 0],
      [0.38, 0],
      [0.42, 0.04],
      [0.42, 0.5],
      [0.39, 0.56],
      [0.12, 0.58],
      [0, 0.575],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const body = new THREE.LatheGeometry(profile, 72);

    const ridges: THREE.BufferGeometry[] = [];
    const count = 48;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const ridge = new THREE.BoxGeometry(0.02, 0.34, 0.03);
      ridge.translate(0.425, 0.25, 0);
      ridge.rotateY(a);
      ridges.push(ridge);
    }
    return { body, ridges: mergeSolid(ridges) };
  }, []);
}

export function Knob({ slot, material }: { slot: KeyDef; material: MaterialSpec }) {
  const mat = usePartMaterial(material, "knob");
  const encoder = usePartMaterial(ENCODER, "knob");
  const { body, ridges } = useKnobGeometry();

  return (
    <group position={[slot.x, 0, slot.z]}>
      <group position={[0, 0.34, 0]}>
        <mesh geometry={body} material={mat} castShadow />
        <mesh geometry={ridges} material={mat} />
        <mesh position={[0, 0.582, -0.22]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.035, 0.14]} />
          <meshBasicMaterial color="#f0a35f" toneMapped={false} />
        </mesh>
      </group>
      {/* Rotary encoder body sitting in the switch position. */}
      <mesh position={[0, 0.05, 0]} material={encoder}>
        <boxGeometry args={[0.6, 0.32, 0.6]} />
      </mesh>
      <mesh position={[0, 0.27, 0]} material={encoder}>
        <cylinderGeometry args={[0.07, 0.07, 0.2, 16]} />
      </mesh>
    </group>
  );
}
