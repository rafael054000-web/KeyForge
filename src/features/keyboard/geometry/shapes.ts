import * as THREE from "three";

/**
 * 2D helpers working in the XZ plane. THREE.Shape uses (x, y);
 * we store world Z in the shape's Y so extruded slabs line up with the layout.
 */

export type Point2 = [number, number];

/** Rounded rectangle outline, clockwise in XZ (outward normals when lofted). */
export function roundedRectPoints(
  width: number,
  depth: number,
  radius: number,
  segments = 5,
  cx = 0,
  cz = 0,
): Point2[] {
  const hx = width / 2;
  const hz = depth / 2;
  const r = Math.min(radius, hx, hz);
  const corners: Array<[number, number, number]> = [
    [hx - r, -(hz - r), 0],
    [-(hx - r), -(hz - r), -Math.PI / 2],
    [-(hx - r), hz - r, -Math.PI],
    [hx - r, hz - r, (-3 * Math.PI) / 2],
  ];
  const points: Point2[] = [];
  for (const [x, z, start] of corners) {
    for (let i = 0; i <= segments; i++) {
      const a = start - (i / segments) * (Math.PI / 2);
      points.push([cx + x + Math.cos(a) * r, cz + z + Math.sin(a) * r]);
    }
  }
  return points;
}

export function roundedRectShape(width: number, depth: number, radius: number, cx = 0, cz = 0): THREE.Shape {
  const pts = roundedRectPoints(width, depth, radius, 6, cx, cz);
  return new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, z)));
}

export function rectPath(cx: number, cz: number, width: number, depth: number): THREE.Path {
  const hx = width / 2;
  const hz = depth / 2;
  const path = new THREE.Path();
  path.moveTo(cx - hx, cz - hz);
  path.lineTo(cx - hx, cz + hz);
  path.lineTo(cx + hx, cz + hz);
  path.lineTo(cx + hx, cz - hz);
  path.closePath();
  return path;
}

export function roundedRectPath(cx: number, cz: number, width: number, depth: number, radius: number): THREE.Path {
  const pts = roundedRectPoints(width, depth, radius, 4, cx, cz);
  return new THREE.Path(pts.map(([x, z]) => new THREE.Vector2(x, z)));
}

export function circlePath(cx: number, cz: number, radius: number, segments = 14): THREE.Path {
  const points: THREE.Vector2[] = [];
  for (let i = 0; i < segments; i++) {
    const a = -(i / segments) * Math.PI * 2;
    points.push(new THREE.Vector2(cx + Math.cos(a) * radius, cz + Math.sin(a) * radius));
  }
  return new THREE.Path(points);
}

interface SlabOptions {
  /** Y of the top surface. The slab extends downwards. */
  topY: number;
  thickness: number;
  bevel?: number;
  curveSegments?: number;
}

/** Extrudes an XZ shape (with holes) into a horizontal slab. */
export function extrudeSlab(shape: THREE.Shape, { topY, thickness, bevel = 0, curveSegments = 6 }: SlabOptions) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments,
  });
  // Shape Y -> world Z, extrusion -> world -Y.
  geometry.rotateX(Math.PI / 2);
  geometry.translate(0, topY - bevel, 0);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Planar UVs for the top face: maps the XZ footprint to 0..1 so a canvas
 * texture lines up with the layout (used for the PCB silkscreen).
 */
export function applyTopProjectionUV(geometry: THREE.BufferGeometry, width: number, depth: number) {
  const pos = geometry.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = pos.getX(i) / width + 0.5;
    uv[i * 2 + 1] = 0.5 - pos.getZ(i) / depth;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}
