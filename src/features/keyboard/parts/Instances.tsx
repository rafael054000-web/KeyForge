"use client";

import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";

export type Vec3 = [number, number, number];

/** Renders one geometry at many positions with a single draw call. */
export function Instances({
  geometry,
  material,
  positions,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  positions: Vec3[];
}) {
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    positions.forEach((p, i) => mesh.setMatrixAt(i, m.makeTranslation(p[0], p[1], p[2])));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [positions]);

  if (positions.length === 0) return null;
  // Re-create the mesh when the count changes (InstancedMesh capacity is fixed).
  return <instancedMesh key={positions.length} ref={ref} args={[geometry, material, positions.length]} />;
}
