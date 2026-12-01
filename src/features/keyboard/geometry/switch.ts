import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { loftRoundedRect } from "./loft";

/** Merges geometries after dropping UVs so attribute sets match. */
export function mergeSolid(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const prepared = geometries.map((g) => {
    const copy = g.index ? g : g.toNonIndexed();
    copy.deleteAttribute("uv");
    return copy;
  });
  const merged = mergeGeometries(prepared);
  merged.computeVertexNormals();
  return merged;
}

function box(w: number, h: number, d: number, x: number, y: number, z: number) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
}

function cylinder(r: number, h: number, x: number, y: number, z: number, segments = 12) {
  const g = new THREE.CylinderGeometry(r, r, h, segments);
  g.translate(x, y, z);
  return g;
}

class HelixCurve extends THREE.Curve<THREE.Vector3> {
  constructor(
    private radius: number,
    private bottom: number,
    private top: number,
    private turns: number,
  ) {
    super();
  }
  getPoint(t: number, target = new THREE.Vector3()) {
    const a = t * Math.PI * 2 * this.turns;
    return target.set(Math.cos(a) * this.radius, THREE.MathUtils.lerp(this.bottom, this.top, t), Math.sin(a) * this.radius);
  }
}

export interface SwitchGeometries {
  topHousing: THREE.BufferGeometry;
  bottomHousing: THREE.BufferGeometry;
  stem: THREE.BufferGeometry;
  spring: THREE.BufferGeometry;
  pins: THREE.BufferGeometry;
}

let cached: SwitchGeometries | null = null;

/** One MX-style switch, origin at the plate line (top of plate). Shared by every instance. */
export function getSwitchGeometries(): SwitchGeometries {
  if (cached) return cached;
  const topHousing = loftRoundedRect([
    { width: 0.8, depth: 0.8, radius: 0.06, y: 0 },
    { width: 0.8, depth: 0.8, radius: 0.06, y: 0.19 },
    { width: 0.68, depth: 0.62, radius: 0.09, y: 0.3 },
    { width: 0.6, depth: 0.54, radius: 0.08, y: 0.33 },
  ]);

  const bottomHousing = mergeSolid([
    loftRoundedRect([
      { width: 0.73, depth: 0.73, radius: 0.05, y: -0.27 },
      { width: 0.73, depth: 0.73, radius: 0.05, y: -0.005 },
    ]),
    cylinder(0.1, 0.15, 0, -0.34, 0, 16),
    cylinder(0.04, 0.12, -0.27, -0.32, 0, 8),
    cylinder(0.04, 0.12, 0.27, -0.32, 0, 8),
  ]);

  const stem = mergeSolid([
    box(0.34, 0.16, 0.24, 0, 0.2, 0),
    box(0.2, 0.2, 0.06, 0, 0.42, 0),
    box(0.06, 0.2, 0.2, 0, 0.42, 0),
  ]);

  const spring = new THREE.TubeGeometry(new HelixCurve(0.1, -0.25, 0.14, 6), 120, 0.011, 5, false);
  spring.deleteAttribute("uv");

  const pins = mergeSolid([cylinder(0.018, 0.17, -0.2, -0.35, -0.13, 6), cylinder(0.018, 0.17, 0.133, -0.35, -0.267, 6)]);

  cached = { topHousing, bottomHousing, stem, spring, pins };
  return cached;
}

/** Plate-mount stabilizer housing, centered on its X position. */
export function getStabilizerHousingGeometry(): THREE.BufferGeometry {
  return mergeSolid([
    loftRoundedRect([
      { width: 0.28, depth: 0.56, radius: 0.04, y: -0.22 },
      { width: 0.28, depth: 0.56, radius: 0.04, y: 0.12 },
    ]),
    box(0.14, 0.26, 0.14, 0, 0.24, 0.02),
  ]);
}
