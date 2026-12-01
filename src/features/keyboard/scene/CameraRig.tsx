"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FOCUS_Y } from "../layers";
import { useStageBus } from "./stage-context";

const BASE_FOV = 28;

interface CameraRigProps {
  autoRotate?: boolean;
  enableZoom?: boolean;
}

/** Orbit controls with gentle limits; the focus point follows the explode animation. */
export function CameraRig({ autoRotate = false, enableZoom = true }: CameraRigProps) {
  const bus = useStageBus();
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;

  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);

  useFrame(() => {
    // Widen the field of view on narrow stages so the whole stack stays in frame.
    const aspect = size.width / size.height;
    const fov = THREE.MathUtils.clamp(BASE_FOV * Math.pow(Math.max(1.55 / aspect, 1), 0.9), BASE_FOV, 58);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, fov, 0.15);
      camera.updateProjectionMatrix();
    }
    if (!controls) return;
    const p = bus.progress;
    const eased = p * p * (3 - 2 * p);
    controls.target.y = FOCUS_Y.assembled + (FOCUS_Y.exploded - FOCUS_Y.assembled) * eased;
    controls.update();
  });

  return (
    <OrbitControls
      makeDefault
      enablePan={false}
      enableZoom={enableZoom}
      enableDamping
      dampingFactor={0.08}
      minDistance={14}
      maxDistance={70}
      minPolarAngle={Math.PI * 0.18}
      maxPolarAngle={Math.PI * 0.46}
      minAzimuthAngle={autoRotate ? -Infinity : -Math.PI * 0.32}
      maxAzimuthAngle={autoRotate ? Infinity : Math.PI * 0.32}
      autoRotate={autoRotate}
      autoRotateSpeed={0.35}
    />
  );
}
