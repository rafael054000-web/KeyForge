"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { MaterialSpec } from "@/types/keyboard";
import { DIM } from "../dimensions";
import { extrudeSlab, roundedRectPath, roundedRectShape } from "../geometry/shapes";
import { usePartMaterial } from "../materials";

const { case: C } = DIM;
const RUBBER = { color: "#3a3a39", roughness: 0.95, metalness: 0 };
const DAUGHTERBOARD = { color: "#1f2020", roughness: 0.5, metalness: 0.1 };
const PORT = { color: "#b9b9b6", roughness: 0.3, metalness: 1 };

function frameShape(innerWidth: number, innerDepth: number, innerRadius: number) {
  const shape = roundedRectShape(C.width, C.depth, C.radius);
  shape.holes.push(roundedRectPath(0, 0, innerWidth, innerDepth, innerRadius));
  return shape;
}

/** Machined top frame with a chamfered top edge. */
export function TopCase({ material }: { material: MaterialSpec }) {
  const mat = usePartMaterial(material, "topCase");
  const geometry = useMemo(
    () =>
      extrudeSlab(frameShape(C.opening.width, C.opening.depth, C.opening.radius), {
        topY: C.topY,
        thickness: C.topHeight,
        bevel: 0.035,
      }),
    [],
  );
  const badge = useMemo(() => {
    const g = new THREE.BoxGeometry(0.9, 0.01, 0.14);
    g.translate(-C.width / 2 + 1.2, C.topY + 0.002, C.depth / 2 - 0.3);
    return g;
  }, []);

  return (
    <group>
      <mesh geometry={geometry} material={mat} castShadow receiveShadow />
      <mesh geometry={badge}>
        <meshStandardMaterial color="#8d8a84" metalness={0.8} roughness={0.35} />
      </mesh>
    </group>
  );
}

/** Tray with walls, floor, screw bosses and the USB daughterboard. */
export function BottomCase({ material }: { material: MaterialSpec }) {
  const mat = usePartMaterial(material, "bottomCase");
  const board = usePartMaterial(DAUGHTERBOARD, "bottomCase");
  const port = usePartMaterial(PORT, "bottomCase");
  const wallTop = C.topY - C.topHeight;

  const { walls, floor, bosses } = useMemo(() => {
    const inner = C.width - C.wallThickness * 2;
    const innerD = C.depth - C.wallThickness * 2;
    const walls = extrudeSlab(frameShape(inner, innerD, 0.12), {
      topY: wallTop,
      thickness: C.bottomWallHeight,
      bevel: 0.02,
    });
    const floor = extrudeSlab(roundedRectShape(C.width, C.depth, C.radius), {
      topY: wallTop - C.bottomWallHeight,
      thickness: C.floorThickness,
      bevel: 0.03,
    });
    const bosses = [-6.5, -2, 2, 6.5].flatMap((x) =>
      [-2.2, 2.2].map((z) => new THREE.Vector3(x, wallTop - C.bottomWallHeight + 0.15, z)),
    );
    return { walls, floor, bosses };
  }, [wallTop]);

  return (
    <group>
      <mesh geometry={walls} material={mat} castShadow receiveShadow />
      <mesh geometry={floor} material={mat} castShadow receiveShadow />
      {bosses.map((p, i) => (
        <mesh key={i} position={p} material={mat}>
          <cylinderGeometry args={[0.13, 0.15, 0.3, 18]} />
        </mesh>
      ))}
      <mesh position={[0, wallTop - 0.38, -C.depth / 2 + 0.7]} material={board}>
        <boxGeometry args={[1.3, 0.05, 0.7]} />
      </mesh>
      <mesh position={[0, wallTop - 0.3, -C.depth / 2 + 0.45]} material={port}>
        <boxGeometry args={[0.46, 0.16, 0.3]} />
      </mesh>
    </group>
  );
}

/** Rubber feet, animated as their own layer so they float below the case. */
export function Feet() {
  const mat = usePartMaterial(RUBBER, "bottomCase");
  const y = C.topY - C.topHeight - C.bottomWallHeight - C.floorThickness - 0.04;
  const positions: Array<[number, number, number]> = [
    [-C.width / 2 + 1, y, -C.depth / 2 + 0.8],
    [C.width / 2 - 1, y, -C.depth / 2 + 0.8],
    [-C.width / 2 + 1, y, C.depth / 2 - 0.7],
    [C.width / 2 - 1, y, C.depth / 2 - 0.7],
  ];
  return (
    <group>
      {positions.map((p, i) => (
        <mesh key={i} position={p} material={mat}>
          <cylinderGeometry args={[0.32, 0.32, 0.08, 28]} />
        </mesh>
      ))}
    </group>
  );
}
