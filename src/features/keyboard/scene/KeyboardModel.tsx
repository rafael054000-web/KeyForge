"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { resolveVisuals } from "@/lib/parts";
import { useViewStore } from "@/store/view-store";
import type { CategoryId, KeyboardConfig } from "@/types/keyboard";
import { LAYERS, STAGGER, type LayerId } from "../layers";
import { KEYS } from "../layout";
import { BottomCase, Feet, TopCase } from "../parts/Cases";
import { CaseFoam, Gaskets, Pcb, Plate, PlateFoam, SwitchPad } from "../parts/Internals";
import { Keycaps } from "../parts/Keycaps";
import { Knob } from "../parts/Knob";
import { Switches } from "../parts/Switches";
import { tickHighlights } from "../materials";
import { useStageBus } from "./stage-context";

/** Damping rate of the explode animation (higher = snappier). */
const EXPLODE_DAMPING = 2.4;
/** Faster damping when following an external driver such as page scroll. */
const DRIVEN_DAMPING = 5;
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);

/** Staggered progress for the i-th layer from the top: keycaps lift first, land last. */
export function layerProgress(progress: number, index: number) {
  const span = 1 - (LAYERS.length - 1) * STAGGER;
  return smoothstep(clamp01((progress - index * STAGGER) / span));
}

interface KeyboardModelProps {
  config: KeyboardConfig;
  interactive?: boolean;
  onSelect?: (category: CategoryId) => void;
  /** External explode target (0..1), e.g. driven by scroll. Overrides the view store. */
  progressRef?: { current: number };
  /** Jump straight to the target (used for still renders). */
  instant?: boolean;
}

export function KeyboardModel({ config, interactive = false, onSelect, progressRef, instant = false }: KeyboardModelProps) {
  const bus = useStageBus();
  const exploded = useViewStore((s) => s.exploded);
  const setHovered = useViewStore((s) => s.setHovered);
  const groups = useRef<Partial<Record<LayerId, THREE.Group>>>({});

  const v = useMemo(() => resolveVisuals(config), [config]);
  const knobSlot = KEYS.find((k) => k.isKnobSlot)!;
  const keys = useMemo(() => (v.knob ? KEYS.filter((k) => !k.isKnobSlot) : KEYS), [v.knob]);

  useEffect(() => {
    const hidden = new Set<LayerId>();
    if (!v.knob) hidden.add("knob");
    if (!v.plateFoam) hidden.add("plateFoam");
    if (!v.pcbFoam) hidden.add("pcbFoam");
    if (!v.caseFoam) hidden.add("caseFoam");
    bus.hidden = hidden;
  }, [bus, v]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const target = progressRef ? progressRef.current : exploded ? 1 : 0;
    if (instant) bus.progress = target;
    else {
      bus.progress = THREE.MathUtils.damp(bus.progress, target, progressRef ? DRIVEN_DAMPING : EXPLODE_DAMPING, dt);
      if (Math.abs(bus.progress - target) < 0.0005) bus.progress = target;
    }
    LAYERS.forEach((layer, i) => {
      const offset = layer.explodeOffset * layerProgress(bus.progress, i);
      bus.offsets[layer.id] = offset;
      const group = groups.current[layer.id];
      if (group) group.position.y = offset;
    });
    tickHighlights(dt);
  });

  const handlers = (category: CategoryId) =>
    interactive
      ? {
          onPointerOver: (e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation();
            setHovered(category);
            document.body.style.cursor = "pointer";
          },
          onPointerOut: () => {
            setHovered(null);
            document.body.style.cursor = "";
          },
          onClick: (e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation();
            onSelect?.(category);
          },
        }
      : {};

  const layer = (id: LayerId, category: CategoryId, children: ReactNode) => (
    <group
      key={id}
      ref={(g) => {
        if (g) groups.current[id] = g;
      }}
      {...handlers(category)}
    >
      {children}
    </group>
  );

  useEffect(() => () => void (document.body.style.cursor = ""), []);

  return (
    <group>
      {layer("keycaps", "keycaps", <Keycaps keys={keys} colorway={v.keycaps} />)}
      {layer("knob", "knob", v.knob && <Knob slot={knobSlot} material={v.knob.material} />)}
      {layer("switches", "switches", <Switches keys={keys} spec={v.switches} />)}
      {layer("topCase", "topCase", <TopCase material={v.topCase.material} />)}
      {layer("gaskets", "gaskets", <Gaskets visual={v.gaskets} />)}
      {layer("plate", "plate", <Plate visual={v.plate} />)}
      {layer("plateFoam", "plateFoam", v.plateFoam && <PlateFoam material={v.plateFoam.material} />)}
      {layer("pcbFoam", "pcbFoam", v.pcbFoam && <SwitchPad material={v.pcbFoam.material} />)}
      {layer("pcb", "pcb", <Pcb visual={v.pcb} />)}
      {layer("caseFoam", "caseFoam", v.caseFoam && <CaseFoam material={v.caseFoam.material} />)}
      {layer("bottomCase", "bottomCase", <BottomCase material={v.bottomCase.material} />)}
      {layer("feet", "bottomCase", <Feet />)}
    </group>
  );
}
