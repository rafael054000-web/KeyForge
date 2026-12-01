"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import type * as THREE from "three";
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
import { useStageBus } from "./stage-context";

const DURATION = 1.5;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t: number) => Math.min(Math.max(t, 0), 1);

/** Staggered progress for the i-th layer from the top: keycaps lift first, land last. */
export function layerProgress(progress: number, index: number) {
  const span = 1 - (LAYERS.length - 1) * STAGGER;
  return easeInOut(clamp01((progress - index * STAGGER) / span));
}

interface KeyboardModelProps {
  config: KeyboardConfig;
  interactive?: boolean;
  onSelect?: (category: CategoryId) => void;
}

export function KeyboardModel({ config, interactive = false, onSelect }: KeyboardModelProps) {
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
    const target = exploded ? 1 : 0;
    const step = Math.min(delta, 0.12) / DURATION;
    bus.progress = target > bus.progress ? Math.min(bus.progress + step, 1) : Math.max(bus.progress - step, 0);
    LAYERS.forEach((layer, i) => {
      const offset = layer.explodeOffset * layerProgress(bus.progress, i);
      bus.offsets[layer.id] = offset;
      const group = groups.current[layer.id];
      if (group) group.position.y = offset;
    });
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
