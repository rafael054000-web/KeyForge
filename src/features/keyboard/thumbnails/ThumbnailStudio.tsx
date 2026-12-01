"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect } from "react";
import * as THREE from "three";
import { useThumbnailStore, type ThumbnailJob } from "@/store/thumbnail-store";
import { STAGE_BACKGROUND } from "../KeyboardStage";
import { FOCUS_Y } from "../layers";
import { HighlightContext } from "../materials";
import { KeyboardModel } from "../scene/KeyboardModel";
import { StageProvider } from "../scene/stage-context";
import { StudioEnvironment } from "../scene/StudioEnvironment";

const WIDTH = 960;
const HEIGHT = 600;
/** Frames rendered before capture, so textures, environment and shadows have settled. */
const WARMUP_FRAMES = 6;

const SHOTS = {
  assembled: { position: new THREE.Vector3(9.5, 13.5, 18.5), target: new THREE.Vector3(0, FOCUS_Y.assembled - 0.2, 0.4), progress: 0 },
  exploded: { position: new THREE.Vector3(8.6, 27.5, 25.5), target: new THREE.Vector3(0, FOCUS_Y.exploded, 0), progress: 1 },
} as const;

function Shot({ job, onDone }: { job: ThumbnailJob; onDone: (url: string) => void }) {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const shot = SHOTS[job.variant];

  useLayoutEffect(() => {
    camera.position.copy(shot.position);
    camera.lookAt(shot.target);
    camera.updateProjectionMatrix();
  }, [camera, shot]);

  useEffect(() => {
    let frames = 0;
    let raf = 0;
    const tick = () => {
      invalidate();
      if (++frames < WARMUP_FRAMES) raf = requestAnimationFrame(tick);
      else raf = requestAnimationFrame(() => onDone(gl.domElement.toDataURL("image/webp", 0.9)));
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [gl, invalidate, onDone]);

  return (
    <>
      {/* Exploded shots show the glass switches, which need an opaque backdrop to refract. */}
      <StudioEnvironment
        background={job.variant === "exploded" ? STAGE_BACKGROUND : undefined}
        shadowY={job.variant === "exploded" ? -2.25 : -1.2}
      />
      <KeyboardModel config={job.config} progressRef={{ current: shot.progress }} instant />
    </>
  );
}

/** Off-screen renderer that turns queued builds into transparent product shots. */
export default function ThumbnailStudio() {
  const job = useThumbnailStore((s) => s.queue[0]);
  const complete = useThumbnailStore((s) => s.complete);

  return (
    <div aria-hidden style={{ position: "fixed", left: -10000, top: 0, width: WIDTH, height: HEIGHT, pointerEvents: "none" }}>
      <Canvas
        frameloop="demand"
        dpr={1}
        camera={{ fov: 30, near: 0.5, far: 200 }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      >
        <HighlightContext.Provider value={false}>
          <StageProvider>{job && <Shot key={job.key} job={job} onDone={(url) => complete(job.key, url)} />}</StageProvider>
        </HighlightContext.Provider>
      </Canvas>
    </div>
  );
}
