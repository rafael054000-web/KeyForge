import * as THREE from "three";
import { loftRoundedRect, type LoftLevel } from "./loft";

/** Sculpted cherry-like profile per physical row: height and top tilt (radians). */
const ROW_PROFILE: Record<number, { height: number; tilt: number }> = {
  0: { height: 0.5, tilt: 0.16 },
  1: { height: 0.5, tilt: 0.12 },
  2: { height: 0.43, tilt: 0.06 },
  3: { height: 0.4, tilt: 0 },
  4: { height: 0.42, tilt: -0.08 },
  5: { height: 0.42, tilt: -0.08 },
};

const BOTTOM_DEPTH = 0.945;
const TOP_INSET = 0.15;
const TOP_OFFSET_Z = -0.03;

export interface KeycapProfile {
  height: number;
  tilt: number;
  bottomWidth: number;
  topWidth: number;
  dish: number;
}

export function keycapProfile(width: number, row: number): KeycapProfile {
  const { height, tilt } = ROW_PROFILE[row] ?? ROW_PROFILE[3];
  const bottomWidth = width - 0.055;
  const topWidth = bottomWidth - TOP_INSET * 2;
  const dish = width >= 6 ? 0 : width > 1.25 ? 0.022 : 0.028;
  return { height, tilt, bottomWidth, topWidth, dish };
}

/** Height of the top surface at (x, z), relative to the keycap bottom. */
export function keycapSurfaceY(profile: KeycapProfile, x: number, z: number): number {
  const half = profile.topWidth / 2;
  const nx = Math.min(Math.abs(x) / half, 1);
  return profile.height - z * Math.tan(profile.tilt) - profile.dish * (1 - nx * nx);
}

const cache = new Map<string, THREE.BufferGeometry>();

/** Lofted keycap with tapered walls, tilted top and a cylindrical dish. Origin at bottom center. */
export function getKeycapGeometry(width: number, row: number): THREE.BufferGeometry {
  const key = `${width}:${row}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const p = keycapProfile(width, row);
  const topDepth = BOTTOM_DEPTH - TOP_INSET * 2;
  const steps = [0, 0.3, 0.65, 0.88, 1];
  const levels: LoftLevel[] = steps.map((t) => {
    const e = Math.pow(t, 1.3);
    return {
      width: THREE.MathUtils.lerp(p.bottomWidth, p.topWidth, e),
      depth: THREE.MathUtils.lerp(BOTTOM_DEPTH, topDepth, e),
      radius: THREE.MathUtils.lerp(0.06, 0.13, e),
      z: TOP_OFFSET_Z * e,
      y: t,
    };
  });

  const geometry = loftRoundedRect(levels, {
    segments: 5,
    capRings: 5,
    // Each level stores t (0..1); map it onto the sculpted surface.
    shapeY: (x, z, t) => t * keycapSurfaceY(p, x, z),
  });
  cache.set(key, geometry);
  return geometry;
}
