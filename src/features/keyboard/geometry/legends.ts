import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { KeyDef } from "../layout";
import { keycapProfile, keycapSurfaceY } from "./keycap";

const CELL = 128;
const COLS = 16;
const LEGEND_SIZE = 0.42;

export interface LegendAtlas {
  geometry: THREE.BufferGeometry;
  /** Keys in atlas order; index i lives in cell i. */
  keys: KeyDef[];
  rows: number;
}

function legendPlacement(key: KeyDef) {
  const profile = keycapProfile(key.width, key.row);
  const isWide = key.width > 1.3;
  const x = isWide ? -profile.topWidth / 2 + LEGEND_SIZE / 2 + 0.02 : 0;
  const z = -0.03;
  const y = keycapSurfaceY(profile, x, z) + 0.008;
  return { x, y, z, tilt: profile.tilt };
}

/** One merged mesh holding every legend quad, UV-mapped into a shared canvas atlas. */
export function createLegendGeometry(keys: KeyDef[], keycapY: number): LegendAtlas {
  const labelled = keys.filter((k) => k.legend.length > 0);
  const rows = Math.ceil(labelled.length / COLS);

  const quads = labelled.map((key, i) => {
    const quad = new THREE.PlaneGeometry(LEGEND_SIZE, LEGEND_SIZE);
    const uv = quad.attributes.uv;
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    for (let v = 0; v < uv.count; v++) {
      uv.setXY(v, (col + uv.getX(v)) / COLS, 1 - (row + 1 - uv.getY(v)) / rows);
    }
    const place = legendPlacement(key);
    quad.rotateX(-Math.PI / 2);
    quad.rotateX(place.tilt);
    quad.translate(key.x + place.x, keycapY + place.y, key.z + place.z);
    return quad;
  });

  return { geometry: mergeGeometries(quads), keys: labelled, rows };
}

/** Paints the legends for a colorway. Wide keys get left-aligned legends, like real modifiers. */
export function paintLegendAtlas(
  atlas: LegendAtlas,
  colorFor: (key: KeyDef) => string,
  canvas: HTMLCanvasElement = document.createElement("canvas"),
): HTMLCanvasElement {
  canvas.width = COLS * CELL;
  canvas.height = atlas.rows * CELL;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = "middle";

  atlas.keys.forEach((key, i) => {
    const cx = (i % COLS) * CELL;
    const cy = Math.floor(i / COLS) * CELL;
    const text = key.legend;
    const size = text.length === 1 ? 58 : text.length <= 3 ? 36 : 27;
    ctx.font = `500 ${size}px "Geist", "Helvetica Neue", Arial, sans-serif`;
    ctx.fillStyle = colorFor(key);
    const isWide = key.width > 1.3;
    ctx.textAlign = isWide ? "left" : "center";
    ctx.fillText(text, isWide ? cx + 14 : cx + CELL / 2, cy + CELL / 2 + 2);
  });
  return canvas;
}
