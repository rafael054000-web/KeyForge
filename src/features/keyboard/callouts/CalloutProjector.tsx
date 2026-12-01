"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { LAYERS } from "../layers";
import { useStageBus, type CalloutPoint } from "../scene/stage-context";

/** Projects every callout anchor to screen space each frame and hands it to the DOM overlay. */
export function CalloutProjector() {
  const bus = useStageBus();
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const v = useMemo(() => new THREE.Vector3(), []);
  const withCallout = useMemo(() => LAYERS.filter((l) => l.callout), []);

  useFrame(() => {
    if (!bus.drawCallouts) return;
    const points: CalloutPoint[] = [];
    for (const layer of withCallout) {
      if (bus.hidden.has(layer.id)) continue;
      const [x, y, z] = layer.callout!.anchor;
      v.set(x, y + (bus.offsets[layer.id] ?? 0), z).project(camera);
      points.push({ id: layer.id, x: (v.x * 0.5 + 0.5) * size.width, y: (-v.y * 0.5 + 0.5) * size.height });
    }
    bus.drawCallouts(points, size.width, size.height, bus.progress);
  });

  return null;
}
