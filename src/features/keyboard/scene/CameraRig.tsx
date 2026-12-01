"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { FOCUS_Y } from "../layers";
import { useStageBus } from "./stage-context";

const BASE_FOV = 28;
const AZIMUTH_LIMIT = Math.PI * 0.4;
/** How much the camera tilts while orbiting with the wheel: gives a diagonal sweep. */
const POLAR_SWAY = 0.14;
const smoothstep = (t: number) => t * t * (3 - 2 * t);

interface OrbitLike {
  target: THREE.Vector3;
  update: () => void;
  getAzimuthalAngle: () => number;
  getPolarAngle: () => number;
  setAzimuthalAngle: (v: number) => void;
  setPolarAngle: (v: number) => void;
  addEventListener: (type: "start", listener: () => void) => void;
  removeEventListener: (type: "start", listener: () => void) => void;
}

export interface CameraRigProps {
  autoRotate?: boolean;
  enableRotate?: boolean;
  /** Camera distance when assembled / exploded; the dolly follows the explode animation. */
  distance?: { assembled: number; exploded: number };
  /** Pixels covered on the right by an overlay (e.g. the options panel). The view re-centers in the free area. */
  rightInset?: number;
  /** Extra horizontal shift in pixels (positive moves the model left). */
  shiftRef?: { current: number };
  /** External azimuth target in radians (e.g. driven by scroll). */
  orbitRef?: { current: number };
  /** Mouse wheel orbits the model instead of zooming. */
  wheelRotate?: boolean;
}

const DEFAULT_DISTANCE = { assembled: 30, exploded: 47 };

/**
 * Orbit controls plus every smooth camera behaviour: focus and dolly follow the explode
 * animation, the frame slides with a film offset (no canvas resize), and the wheel or
 * page scroll can drive the orbit with damping.
 */
export function CameraRig({
  autoRotate = false,
  enableRotate = true,
  distance = DEFAULT_DISTANCE,
  rightInset = 0,
  shiftRef,
  orbitRef,
  wheelRotate = false,
}: CameraRigProps) {
  const bus = useStageBus();
  const controls = useThree((s) => s.controls) as unknown as OrbitLike | null;
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const gl = useThree((s) => s.gl);

  const drive = useRef<{ azimuth: number; polar: number } | null>(null);
  const basePolar = useRef<number | null>(null);
  const lastOrbit = useRef<number | null>(null);
  const shift = useRef(0);
  const offset = useRef(new THREE.Vector3());

  useEffect(() => {
    if (!wheelRotate || !controls) return;
    const el = gl.domElement;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const base = basePolar.current ?? controls.getPolarAngle();
      const current = drive.current?.azimuth ?? controls.getAzimuthalAngle();
      const azimuth = THREE.MathUtils.clamp(current + e.deltaY * 0.0016, -AZIMUTH_LIMIT, AZIMUTH_LIMIT);
      drive.current = { azimuth, polar: base - POLAR_SWAY * (azimuth / AZIMUTH_LIMIT) };
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [wheelRotate, controls, gl]);

  // A drag always wins over the eased orbit drivers, so the model never feels locked.
  useEffect(() => {
    if (!controls) return;
    const release = () => {
      drive.current = null;
    };
    controls.addEventListener("start", release);
    return () => controls.removeEventListener("start", release);
  }, [controls]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);

    // Widen the field of view on narrow stages so the whole stack stays in frame.
    const aspect = size.width / size.height;
    const fov = THREE.MathUtils.clamp(BASE_FOV * Math.pow(Math.max(1.55 / aspect, 1), 0.9), BASE_FOV, 58);
    let dirty = false;
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = THREE.MathUtils.damp(camera.fov, fov, 6, dt);
      dirty = true;
    }

    // Slide the frame sideways with a film offset so overlays never resize the canvas.
    shift.current = THREE.MathUtils.damp(shift.current, rightInset / 2 + (shiftRef?.current ?? 0), 5, dt);
    bus.inset = THREE.MathUtils.damp(bus.inset, rightInset, 5, dt);
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const film = (shift.current / size.width) * camera.getFilmWidth() * camera.aspect * 2 * tanHalf;
    if (Math.abs(camera.filmOffset - film) > 1e-4) {
      camera.filmOffset = film;
      dirty = true;
    }
    if (dirty) camera.updateProjectionMatrix();

    if (!controls) return;
    if (basePolar.current === null) basePolar.current = controls.getPolarAngle();

    // Focus height and dolly distance follow the explode animation.
    const eased = smoothstep(bus.progress);
    controls.target.y = THREE.MathUtils.lerp(FOCUS_Y.assembled, FOCUS_Y.exploded, eased);
    const dist = THREE.MathUtils.lerp(distance.assembled, distance.exploded, eased);
    offset.current.subVectors(camera.position, controls.target);
    if (Math.abs(offset.current.length() - dist) > 0.001) {
      camera.position.copy(controls.target).add(offset.current.setLength(dist));
    }

    // External orbit driver (scroll) and wheel orbit, both eased.
    if (orbitRef && lastOrbit.current === null) {
      // First frame: start at the requested angle instead of easing into it.
      lastOrbit.current = orbitRef.current;
      controls.setAzimuthalAngle(orbitRef.current);
    } else if (orbitRef && orbitRef.current !== lastOrbit.current) {
      lastOrbit.current = orbitRef.current;
      drive.current = { azimuth: orbitRef.current, polar: basePolar.current };
    }
    if (drive.current) {
      const az = controls.getAzimuthalAngle();
      const po = controls.getPolarAngle();
      const nextAz = THREE.MathUtils.damp(az, drive.current.azimuth, 4, dt);
      const nextPo = THREE.MathUtils.damp(po, drive.current.polar, 4, dt);
      controls.setAzimuthalAngle(nextAz);
      controls.setPolarAngle(nextPo);
      if (Math.abs(nextAz - drive.current.azimuth) < 0.0005 && Math.abs(nextPo - drive.current.polar) < 0.0005) {
        drive.current = null;
      }
    }
    controls.update();
  });

  return (
    <OrbitControls
      makeDefault
      enablePan={false}
      enableZoom={false}
      enableRotate={enableRotate}
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.6}
      minPolarAngle={Math.PI * 0.16}
      maxPolarAngle={Math.PI * 0.46}
      minAzimuthAngle={autoRotate ? -Infinity : -AZIMUTH_LIMIT}
      maxAzimuthAngle={autoRotate ? Infinity : AZIMUTH_LIMIT}
      autoRotate={autoRotate}
      autoRotateSpeed={0.35}
    />
  );
}
