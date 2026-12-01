import * as THREE from "three";
import { roundedRectPoints } from "./shapes";

export interface LoftLevel {
  width: number;
  depth: number;
  radius: number;
  y: number;
  /** Optional Z offset of the ring center. */
  z?: number;
}

interface LoftOptions {
  segments?: number;
  topCap?: boolean;
  bottomCap?: boolean;
  /** Rings used to tessellate the top cap (more = smoother dish). */
  capRings?: number;
  /** Post-process the Y of every vertex (used for keycap tilt and dish). */
  shapeY?: (x: number, z: number, y: number) => number;
}

/**
 * Lofts a sequence of rounded rectangles into a closed solid.
 * Walls and caps use separate vertices so edges stay crisp.
 */
export function loftRoundedRect(levels: LoftLevel[], options: LoftOptions = {}): THREE.BufferGeometry {
  const { segments = 5, topCap = true, bottomCap = true, capRings = 4, shapeY = (_x, _z, y) => y } = options;
  const positions: number[] = [];
  const indices: number[] = [];

  const rings = levels.map((l) => roundedRectPoints(l.width, l.depth, l.radius, segments, 0, l.z ?? 0));
  const n = rings[0].length;

  // Walls.
  rings.forEach((ring, li) => {
    ring.forEach(([x, z]) => positions.push(x, shapeY(x, z, levels[li].y), z));
  });
  for (let l = 0; l < rings.length - 1; l++) {
    for (let i = 0; i < n; i++) {
      const a = l * n + i;
      const b = l * n + ((i + 1) % n);
      const c = (l + 1) * n + i;
      const d = (l + 1) * n + ((i + 1) % n);
      indices.push(a, b, c, b, d, c);
    }
  }

  // Top cap: concentric rings shrinking to the center, so the dish can curve.
  if (topCap) {
    const top = levels[levels.length - 1];
    const cz = top.z ?? 0;
    const start = positions.length / 3;
    const outer = rings[rings.length - 1];
    for (let k = 0; k < capRings; k++) {
      const s = 1 - k / capRings;
      outer.forEach(([x, z]) => {
        const px = x * s;
        const pz = cz + (z - cz) * s;
        positions.push(px, shapeY(px, pz, top.y), pz);
      });
    }
    const center = positions.length / 3;
    positions.push(0, shapeY(0, cz, top.y), cz);
    for (let k = 0; k < capRings - 1; k++) {
      for (let i = 0; i < n; i++) {
        const o = start + k * n + i;
        const o2 = start + k * n + ((i + 1) % n);
        const inn = start + (k + 1) * n + i;
        const inn2 = start + (k + 1) * n + ((i + 1) % n);
        indices.push(o, o2, inn, o2, inn2, inn);
      }
    }
    const last = start + (capRings - 1) * n;
    for (let i = 0; i < n; i++) indices.push(center, last + i, last + ((i + 1) % n));
  }

  if (bottomCap) {
    const bottom = levels[0];
    const start = positions.length / 3;
    rings[0].forEach(([x, z]) => positions.push(x, shapeY(x, z, bottom.y), z));
    const center = positions.length / 3;
    positions.push(0, bottom.y, bottom.z ?? 0);
    for (let i = 0; i < n; i++) indices.push(center, start + ((i + 1) % n), start + i);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
