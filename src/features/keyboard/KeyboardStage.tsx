"use client";

import { Canvas } from "@react-three/fiber";
import { useEffect } from "react";
import { useViewStore } from "@/store/view-store";
import type { CategoryId, KeyboardConfig } from "@/types/keyboard";
import { CalloutOverlay } from "./callouts/CalloutOverlay";
import { CalloutProjector } from "./callouts/CalloutProjector";
import { CameraRig } from "./scene/CameraRig";
import { KeyboardModel } from "./scene/KeyboardModel";
import { StageProvider } from "./scene/stage-context";
import { StudioEnvironment } from "./scene/StudioEnvironment";

export const STAGE_BACKGROUND = "#efece6";

export interface KeyboardStageProps {
  config: KeyboardConfig;
  /** Hover highlight + click-to-select on the 3D parts. */
  interactive?: boolean;
  showCallouts?: boolean;
  /** Explode state applied on mount; the stage animates into it. */
  initialExploded?: boolean;
  autoRotate?: boolean;
  enableZoom?: boolean;
  cameraPosition?: [number, number, number];
  onSelect?: (category: CategoryId) => void;
  onBackgroundClick?: () => void;
}

export default function KeyboardStage({
  config,
  interactive = false,
  showCallouts = false,
  initialExploded = true,
  autoRotate = false,
  enableZoom = true,
  cameraPosition = [9.7, 34, 33.8],
  onSelect,
  onBackgroundClick,
}: KeyboardStageProps) {
  const setExploded = useViewStore((s) => s.setExploded);

  useEffect(() => {
    // Start assembled, then animate into the requested state once the scene is up.
    setExploded(false);
    useViewStore.setState({ hovered: null, selected: null });
    const id = window.setTimeout(() => setExploded(initialExploded), 450);
    return () => window.clearTimeout(id);
  }, [initialExploded, setExploded]);

  return (
    <StageProvider>
      <div className="relative h-full w-full">
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: cameraPosition, fov: 28, near: 0.5, far: 200 }}
          gl={{ antialias: true }}
          onPointerMissed={onBackgroundClick}
          aria-label="Interactive 3D keyboard"
        >
          <StudioEnvironment background={STAGE_BACKGROUND} />
          <KeyboardModel config={config} interactive={interactive} onSelect={onSelect} />
          {showCallouts && <CalloutProjector />}
          <CameraRig autoRotate={autoRotate} enableZoom={enableZoom} />
        </Canvas>
        {showCallouts && <CalloutOverlay config={config} onSelect={onSelect} />}
      </div>
    </StageProvider>
  );
}
