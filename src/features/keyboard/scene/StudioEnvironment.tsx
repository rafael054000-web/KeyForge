"use client";

import { ContactShadows, Environment, Lightformer } from "@react-three/drei";

interface StudioEnvironmentProps {
  /** Solid scene background; omit for a transparent canvas. */
  background?: string;
  shadowY?: number;
}

/** Soft studio lighting built from local light formers (no HDR download). */
export function StudioEnvironment({ background, shadowY = -2.25 }: StudioEnvironmentProps) {
  return (
    <>
      {background && <color attach="background" args={[background]} />}
      <ambientLight intensity={0.35} />
      <directionalLight position={[6, 14, 9]} intensity={1.5} />
      <directionalLight position={[-9, 6, 5]} intensity={0.45} color="#fff3e6" />
      <directionalLight position={[0, 5, -12]} intensity={0.7} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 9, 2]} rotation-x={Math.PI / 2} scale={[24, 12, 1]} />
        <Lightformer form="rect" intensity={1.1} position={[-12, 3, 4]} rotation-y={Math.PI / 2} scale={[12, 4, 1]} />
        <Lightformer form="rect" intensity={1.1} position={[12, 3, -4]} rotation-y={-Math.PI / 2} scale={[12, 4, 1]} />
        <Lightformer form="ring" intensity={0.9} position={[2, 5, 14]} scale={7} />
      </Environment>
      <ContactShadows position={[0, shadowY, 0]} scale={34} blur={2.6} opacity={0.32} far={14} resolution={512} color="#5a4a3a" />
    </>
  );
}
