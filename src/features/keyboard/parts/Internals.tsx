"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { MaterialSpec, PartVisuals } from "@/types/keyboard";
import { DIM, GASKET_TABS } from "../dimensions";
import { loftRoundedRect } from "../geometry/loft";
import { paintPcbCanvas } from "../geometry/pcb-texture";
import {
  applyTopProjectionUV,
  circlePath,
  extrudeSlab,
  rectPath,
  roundedRectShape,
} from "../geometry/shapes";
import { KEYS, needsStabilizer, rowGapZ, stabilizerOffset } from "../layout";
import { usePartMaterial } from "../materials";
import { Instances, type Vec3 } from "./Instances";

const { plate: P } = DIM;

/** Thin horizontal relief slots between rows. Kept clear of every cutout. */
function flexCutPaths(halfWidth: number): THREE.Path[] {
  const paths: THREE.Path[] = [];
  const segments: Array<[number, number, number]> = [
    [0, -5.2, 5.2],
    [1, -halfWidth + 0.3, -4.6],
    [1, 4.6, halfWidth - 0.3],
    [3, -halfWidth + 0.3, -3.6],
    [3, 3.4, halfWidth - 0.3],
  ];
  for (const [row, x0, x1] of segments) {
    paths.push(rectPath((x0 + x1) / 2, rowGapZ(row), x1 - x0, 0.06));
  }
  return paths;
}

/** Plate outline with gasket tabs protruding from every edge. */
function plateOutline(): THREE.Shape {
  const hw = P.width / 2;
  const hd = P.depth / 2;
  const tw = P.tab.width / 2;
  const L = P.tab.length;
  const xs = GASKET_TABS.filter((t) => t.axis === "z" && t.z < 0).map((t) => t.x);
  const s = new THREE.Shape();
  s.moveTo(-hw, -hd);
  for (const x of xs) {
    s.lineTo(x - tw, -hd);
    s.lineTo(x - tw, -hd - L);
    s.lineTo(x + tw, -hd - L);
    s.lineTo(x + tw, -hd);
  }
  s.lineTo(hw, -hd);
  s.lineTo(hw, -tw);
  s.lineTo(hw + L, -tw);
  s.lineTo(hw + L, tw);
  s.lineTo(hw, tw);
  s.lineTo(hw, hd);
  for (const x of [...xs].reverse()) {
    s.lineTo(x + tw, hd);
    s.lineTo(x + tw, hd + L);
    s.lineTo(x - tw, hd + L);
    s.lineTo(x - tw, hd);
  }
  s.lineTo(-hw, hd);
  s.lineTo(-hw, tw);
  s.lineTo(-hw - L, tw);
  s.lineTo(-hw - L, -tw);
  s.lineTo(-hw, -tw);
  s.closePath();
  return s;
}

function addKeyCutouts(shape: THREE.Shape, size: number, stab: [number, number] | null) {
  for (const k of KEYS) {
    shape.holes.push(rectPath(k.x, k.z, size, size));
    if (stab && needsStabilizer(k)) {
      const s = stabilizerOffset(k);
      shape.holes.push(rectPath(k.x - s, k.z + 0.03, stab[0], stab[1]));
      shape.holes.push(rectPath(k.x + s, k.z + 0.03, stab[0], stab[1]));
    }
  }
}

export function Plate({ visual }: { visual: PartVisuals["plate"] }) {
  const mat = usePartMaterial(visual.material, "plate");
  const geometry = useMemo(() => {
    const shape = plateOutline();
    addKeyCutouts(shape, P.switchCutout, [0.33, 0.72]);
    if (visual.flexCuts) shape.holes.push(...flexCutPaths(P.width / 2));
    return extrudeSlab(shape, { topY: 0, thickness: P.thickness, curveSegments: 2 });
  }, [visual.flexCuts]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} material={mat} castShadow receiveShadow />;
}

export function Gaskets({ visual }: { visual: PartVisuals["gaskets"] }) {
  const mat = usePartMaterial(visual.material, "gaskets");
  const L = P.tab.length;

  const pieces = useMemo(() => {
    return GASKET_TABS.map((tab) => {
      const out = tab.axis === "z" ? Math.sign(tab.z) : Math.sign(tab.x);
      const cx = tab.axis === "x" ? tab.x + out * (L / 2) : tab.x;
      const cz = tab.axis === "z" ? tab.z + out * (L / 2) : tab.z;
      const along = P.tab.width;
      const across = L + 0.1;
      const [w, d] = tab.axis === "z" ? [along, across] : [across, along];
      return { cx, cz, w, d };
    });
  }, [L]);

  const geometry = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    for (const { cx, cz, w, d } of pieces) {
      if (visual.style === "strip") {
        for (const y of [0.04, -P.thickness - 0.005]) {
          const g = loftRoundedRect([
            { width: w - 0.06, depth: d, radius: 0.02, y: y - 0.035 },
            { width: w - 0.06, depth: d, radius: 0.02, y },
          ]);
          parts.push(g.translate(cx, 0, cz));
        }
      } else if (visual.style === "sock") {
        const g = loftRoundedRect([
          { width: w + 0.06, depth: d + 0.04, radius: 0.06, y: -P.thickness - 0.06 },
          { width: w + 0.06, depth: d + 0.04, radius: 0.06, y: 0.06 },
        ]);
        parts.push(g.translate(cx, 0, cz));
      } else {
        for (const y of [0.1, -P.thickness - 0.1]) {
          parts.push(new THREE.SphereGeometry(0.075, 16, 12).translate(cx, y, cz).deleteAttribute("uv"));
        }
      }
    }
    return parts;
  }, [pieces, visual.style]);

  return (
    <group>
      {geometry.map((g, i) => (
        <mesh key={`${visual.style}-${i}`} geometry={g} material={mat} castShadow />
      ))}
    </group>
  );
}

export function PlateFoam({ material }: { material: MaterialSpec }) {
  const mat = usePartMaterial(material, "plateFoam");
  const geometry = useMemo(() => {
    const { inset, thickness, topY } = DIM.plateFoam;
    const shape = roundedRectShape(P.width - inset * 2, P.depth - inset * 2, 0.06);
    addKeyCutouts(shape, 0.76, [0.4, 0.8]);
    return extrudeSlab(shape, { topY, thickness, curveSegments: 2 });
  }, []);
  return <mesh geometry={geometry} material={mat} receiveShadow />;
}

export function SwitchPad({ material }: { material: MaterialSpec }) {
  const mat = usePartMaterial(material, "pcbFoam");
  const geometry = useMemo(() => {
    const { thickness, topY } = DIM.switchPad;
    const shape = roundedRectShape(P.width - 0.2, P.depth - 0.2, 0.06);
    for (const k of KEYS) shape.holes.push(circlePath(k.x, k.z, 0.13, 12));
    return extrudeSlab(shape, { topY, thickness, curveSegments: 2 });
  }, []);
  return <mesh geometry={geometry} material={mat} />;
}

const COMPONENT_BLACK = { color: "#151616", roughness: 0.5, metalness: 0.1 };
const USB_METAL = { color: "#c4c4c1", roughness: 0.25, metalness: 1 };

export function Pcb({ visual }: { visual: PartVisuals["pcb"] }) {
  const { topY, thickness, inset } = DIM.pcb;
  const width = P.width - inset * 2;
  const depth = P.depth - inset * 2;
  const mat = usePartMaterial({ color: "#ffffff", roughness: 0.55, metalness: 0.05 }, "pcb");
  const parts = usePartMaterial(COMPONENT_BLACK, "pcb");
  const metal = usePartMaterial(USB_METAL, "pcb");

  const geometry = useMemo(() => {
    const shape = roundedRectShape(width, depth, 0.06);
    for (const k of KEYS) {
      shape.holes.push(circlePath(k.x, k.z, 0.105, 14));
      shape.holes.push(circlePath(k.x - 0.2, k.z - 0.13, 0.04, 8));
      shape.holes.push(circlePath(k.x + 0.133, k.z - 0.267, 0.04, 8));
    }
    if (visual.flexCuts) shape.holes.push(...flexCutPaths(width / 2));
    const g = extrudeSlab(shape, { topY, thickness, curveSegments: 2 });
    applyTopProjectionUV(g, width, depth);
    return g;
  }, [visual.flexCuts, width, depth, topY, thickness]);

  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(
      paintPcbCanvas({ keys: KEYS, width, depth, soldermask: visual.soldermask, trace: visual.trace }),
    );
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [visual.soldermask, visual.trace, width, depth]);

  useEffect(() => {
    mat.map = texture;
    mat.needsUpdate = true;
    return () => texture.dispose();
  }, [mat, texture]);

  const sockets = useMemo<Vec3[]>(() => KEYS.map((k) => [k.x - 0.03, topY - thickness - 0.045, k.z - 0.2]), [topY, thickness]);
  const diodes = useMemo<Vec3[]>(() => KEYS.map((k) => [k.x + 0.36, topY + 0.012, k.z + 0.12]), [topY]);
  const socketGeo = useMemo(() => new THREE.BoxGeometry(0.42, 0.09, 0.24), []);
  const diodeGeo = useMemo(() => new THREE.BoxGeometry(0.06, 0.025, 0.12), []);

  return (
    <group>
      <mesh geometry={geometry} material={mat} receiveShadow />
      <Instances geometry={socketGeo} material={parts} positions={sockets} />
      <Instances geometry={diodeGeo} material={parts} positions={diodes} />
      <mesh position={[4.9, topY + 0.025, -2.0]} material={parts}>
        <boxGeometry args={[0.42, 0.05, 0.42]} />
      </mesh>
      <mesh position={[0.25, topY + 0.08, -depth / 2 + 0.16]} material={metal}>
        <boxGeometry args={[0.46, 0.15, 0.3]} />
      </mesh>
    </group>
  );
}

export function CaseFoam({ material }: { material: MaterialSpec }) {
  const mat = usePartMaterial(material, "caseFoam");
  const geometry = useMemo(() => {
    const { thickness, topY } = DIM.caseFoam;
    const w = DIM.case.width - DIM.case.wallThickness * 2 - 0.08;
    const d = DIM.case.depth - DIM.case.wallThickness * 2 - 0.08;
    const shape = roundedRectShape(w, d, 0.1);
    shape.holes.push(rectPath(0, -DIM.case.depth / 2 + 0.75, 1.5, 0.6));
    return extrudeSlab(shape, { topY, thickness, curveSegments: 4 });
  }, []);
  return <mesh geometry={geometry} material={mat} receiveShadow />;
}
