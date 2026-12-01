import type { KeyDef } from "../layout";

interface PcbTextureOptions {
  keys: KeyDef[];
  width: number;
  depth: number;
  soldermask: string;
  trace: string;
}

/** Draws soldermask, routed traces, gold pads and silkscreen onto a canvas. */
export function paintPcbCanvas({ keys, width, depth, soldermask, trace }: PcbTextureOptions): HTMLCanvasElement {
  const W = 2048;
  const H = Math.round((W * depth) / width);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const u = W / width;
  const px = (x: number) => (x / width + 0.5) * W;
  const pz = (z: number) => (0.5 + z / depth) * H;

  ctx.fillStyle = soldermask;
  ctx.fillRect(0, 0, W, H);

  // Row buses and column traces.
  ctx.strokeStyle = trace;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  const rows = [...new Set(keys.map((k) => k.z))];
  rows.forEach((z) => {
    ctx.beginPath();
    ctx.moveTo(px(-width / 2 + 0.25), pz(z + 0.42));
    ctx.lineTo(px(width / 2 - 0.25), pz(z + 0.42));
    ctx.stroke();
  });
  keys.forEach((k) => {
    ctx.beginPath();
    ctx.moveTo(px(k.x + 0.13), pz(k.z - 0.27));
    ctx.lineTo(px(k.x + 0.32), pz(k.z - 0.27));
    ctx.lineTo(px(k.x + 0.32), pz(k.z + 0.42));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px(k.x - 0.2), pz(k.z - 0.13));
    ctx.lineTo(px(k.x - 0.38), pz(k.z - 0.13));
    ctx.lineTo(px(k.x - 0.38), pz(k.z - 0.47));
    ctx.stroke();
  });

  // Silkscreen switch outlines.
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 2;
  keys.forEach((k) => {
    const s = 0.74 * u;
    ctx.strokeRect(px(k.x) - s / 2, pz(k.z) - s / 2, s, s);
  });

  // Gold pads around the switch pins.
  ctx.strokeStyle = "#c9a54e";
  ctx.lineWidth = 5;
  keys.forEach((k) => {
    for (const [dx, dz] of [
      [-0.2, -0.13],
      [0.133, -0.267],
    ]) {
      ctx.beginPath();
      ctx.arc(px(k.x + dx), pz(k.z + dz), 0.065 * u, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = `500 ${Math.round(0.16 * u)}px "Geist Mono", monospace`;
  ctx.fillText("KEYFORGE 75  ·  HS  ·  REV 1.2", px(-width / 2 + 0.3), pz(depth / 2 - 0.08));
  return canvas;
}
