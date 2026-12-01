# KeyForge — custom keyboard configurator (portfolio demo)

A frontend-only e-commerce demo for custom 75% mechanical keyboards. The centerpiece is a
procedurally generated 3D keyboard with an exploded view, leader-line callouts and a
layer-by-layer configurator. Products, payments and orders are simulated in the browser.

## Stack

Next.js (App Router, static export) · React · TypeScript · Tailwind CSS v4 ·
Three.js + React Three Fiber + Drei · Zustand · Motion · Lucide · Geist

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in /out
npm run typecheck
```

## Structure

```
src/
  app/                    routes: / · /configure · /shop · /shop/[slug] · /checkout · /orders
  components/
    layout/               navbar, footer, cart drawer, demo banner
    ui/                   button styles, container, field, swatch, build strip
    home/ shop/ configurator/ checkout/ orders/
  features/keyboard/      everything 3D
    layout.ts             75% key layout in keyboard units (1u = 19.05 mm)
    dimensions.ts         physical sizes of every layer
    layers.ts             stack order, explode offsets, callout anchors
    geometry/             procedural geometry: lofted keycaps, switches, plates, PCB texture, legends
    parts/                one React component per physical part
    scene/                model + explode animation, camera rig, studio lighting
    callouts/             screen-space leader lines (DOM overlay fed by the render loop)
  data/                   parts catalog, signature builds, checkout constants
  store/                  zustand stores: build, view, cart, orders (persisted to localStorage)
  lib/                    helpers: share links, part lookup, formatting
  types/
```

## How the 3D works

No model files are loaded: every part is generated from the layout data at runtime.

- **Keycaps** are lofted rounded rectangles with a sculpted, row-dependent profile and a cylindrical
  dish; all keycaps of one colour are merged into a single mesh. Legends are painted into one canvas atlas.
- **Switches** (housings, stem, spring, pins) and stabilizers are instanced — one draw call per part.
- **Plate, foams and PCB** are extruded shapes whose cutouts are computed from the layout, so they
  always line up with the keys. The PCB silkscreen/traces are drawn to a canvas texture.
- **Explode animation** is a single damped progress value with a per-layer stagger. It can follow the
  view store (buttons/clicks) or an external driver (the homepage maps page scroll to it).
- **Camera** (`scene/CameraRig.tsx`): focus and dolly follow the explode progress; overlays such as the
  options panel shift the frame with a film offset instead of resizing the canvas; the mouse wheel
  orbits diagonally in the configurator.
- **Callouts** are projected each frame and written straight to the DOM (no React re-render per frame).
- **Thumbnails** (`thumbnails/`): one off-screen renderer turns queued builds into still images
  (assembled or exploded), cached per session. Used by build cards, cart, checkout and orders, so any
  number of product shots costs a single WebGL context.

## Changing parts

All options live in `src/data/parts.ts`. Adding an option is a data change: give it a name, tags, a CSS
swatch and a `visual` payload (material spec). Signature builds are in `src/data/builds.ts`.

## Notes

- The construction is conceptual: dimensions are plausible approximations, not manufacturing data.
- Builds can be shared with `/configure/?b=<code>`; presets open with `?preset=<slug>`, and a part panel
  with `?focus=<category>`.
