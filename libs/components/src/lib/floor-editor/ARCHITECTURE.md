# Floor Editor — Architecture

An interactive 2D floor-plan editor: draw walls, drop doors/windows that snap onto
walls, place furniture line-art, free text labels and generic markers, organized in
multiple floors. Ported to Angular from
[easy-floorplan](https://github.com/nicosandller/easy-floorplan) (MIT license) —
the geometry, SVG symbol drawings and interaction constants originate there; the
Home-Assistant-specific features (entity binding, live card, trackers) were dropped.

## Usage

```html
<vx-floor-editor [(plan)]="plan" (markerActivate)="open($event.data)" />
```

`plan` is a `model<FloorPlan>` — a plain, JSON-serializable value. The editor never
persists anything itself; the consuming feature owns storage. Treat plans as
**immutable**: the editor replaces objects on every edit and keeps undo snapshots
by reference, so mutating an emitted plan in place corrupts its history.
`markerActivate` fires when a marker is double-clicked. `FloorMarker` is the
generic replacement for easy-floorplan's HA entity items: a positioned icon + label
with an opaque `data` payload, so features can attach their own meaning (assets,
sensors, rooms) without this library knowing about it.

### Feature-specific marker properties

```html
<vx-floor-editor [(plan)]="plan" [markerDefaults]="{ icon: 'chair' }">
  <ng-template let-marker let-update="update" vxFloorMarkerProperties>
    <my-desk-form [desk]="marker.data" (changed)="update({ data: $event })" />
  </ng-template>
</vx-floor-editor>
```

A projected `ng-template[vxFloorMarkerProperties]` is rendered in the side panel
below the built-in fields of the selected marker, with the context
`{ $implicit: marker, marker, update(patch, live?) }`. `update` goes through
`store.updateElement`, so feature edits are undoable like any other; `live`
edits collapse into one undo step per field (bursts). The editor still knows
nothing about `data` — the template owns its meaning.
`markerDefaults` (`Partial<FloorMarker>` without id and position) applies to
markers created with the marker tool, e.g. a desk icon; the marker keeps them
as its own values.

### Background images

```html
<vx-floor-editor [(plan)]="plan" [imageUpload]="upload" [imageResolver]="resolve" /> <vx-floor-viewer [plan]="plan" [imageResolver]="resolve" />
```

`Floor.image` is drawn with `<svg:image href>`, which cannot send a bearer
token. `imageResolver` (`(ref) => Promise<string>`, editor and viewer) turns a
stored reference such as `attachment:<id>` into a URL to draw, e.g. an object
URL of an authenticated download. `FloorImageUrls` (`state/`, provided per
editor/viewer) resolves each reference once (via `syncFloorImages`, an effect
on the plan's images) and revokes object URLs on destroy or when the resolver
is replaced; a failed reference draws nothing. Without a resolver the reference
is the URL. `imageUpload` (`(file) => Promise<string>`, editor) adds a drop zone
next to the image URL field; the returned reference becomes the floor's image
(one undo step, also if the floor was switched meanwhile). "Fit plan to image"
adapts the plan height to the image's aspect ratio.

### Read-only viewer

```html
<vx-floor-viewer [plan]="plan" [(selectedMarker)]="markerId" (markerSelect)="book($event.data)" />
```

`floor-viewer.ts` reuses the store and canvas with `store.readonly` set: no
toolbar, context bar or side panel, just a floor switcher (shown for 2+ floors)
above the canvas. Every left-drag pans, the wheel pans and zooms, and the zoom
buttons stay. Markers are the only interactive elements. A click on a marker
(< `DRAG_THRESHOLD` px of movement, so a drag that starts on a marker still
pans), or Enter/Space on a focused marker, selects it and emits
`markerSelect`. A background click or Escape clears the selection.
`selectedMarker` (marker id) is the source of truth for the selection. Setting it
from outside switches to that marker's floor; switching floors clears it.
Plan updates keep the view and selection, so a host can recolor a booked marker.
Markers carry viewer states: `disabled` renders them dimmed (dashed) and keeps
them out of focus and selection — a press on one still pans, but emits nothing;
`title` is the tooltip and accessible name (before `label`); `badge`
(`{ color?, text? }`) draws a dot or short text at the badge's top right, e.g.
for a half-booked desk. The editor shows `disabled` and `badge` too, but keeps
such markers editable.
The view re-fits only when the plan's width/height changes.

## Data model (`model/`)

All coordinates live in a **virtual canvas space** (`plan.width` × `plan.height`,
default 1000×600). The SVG `viewBox` maps it to the screen; drawings are
resolution-independent.

```
FloorPlan { width, height, grid?, snap?, background?, floors: Floor[], defaultFloor? }
Floor     { id, name, image?, imageOpacity?, walls[], openings[], texts[], furniture[], markers[] }
Wall      { id, x1, y1, x2, y2 }                          — segments; rooms are emergent
Opening   { id, type: door|window, x, y, length, angle,
            motion?: swing|slide, flipH?, flipV?, sliderStyle?: single|bypass|biparting }
Furniture { id, type (23 glyphs), hand?, x, y, w, h, angle?, color? }
FloorText { id, x, y, text, size?, color?, angle? }
FloorMarker { id, x, y, icon?, label?, size?, color?, angle?, data?: unknown,
              disabled?, title?, badge?: { color?, text? } }
```

`snap` is tri-state: `undefined` = snap to the visible grid, `0` = free placement,
`> 0` = custom absolute step (edited in the UI as a percentage of the grid).

## Layers

```
floor-editor.ts            <vx-floor-editor> shell: provides the store, syncs the
                           [(plan)] model, hosts keyboard shortcuts, composes the UI
floor-viewer.ts            <vx-floor-viewer> read-only shell: store in readonly
                           mode + canvas + floor switcher, marker selection model
├─ state/
│  ├─ floor-editor-store   All editor state as signals (plan, activeFloorId, tool,
│  │                       selection, zoom, drafts, marquee) + every mutation
│  ├─ floor-image-urls     Resolved floor image URLs (imageResolver), revoked on
│  │                       destroy; sync-floor-images feeds it from the plan
│  ├─ viewport             Pan/zoom math: zoomAround, fitViewport
│  └─ history              Snapshot-based undo/redo (by reference, cap 60) with
│                          “burst” keys and lazy push (see below)
├─ geometry/
│  ├─ geometry.ts          Pure functions: corner/axis snapping, marquee hit test,
│  │                       group translation, shared-corner detection
│  └─ opening-snap.ts      Project a point onto the nearest wall (placement + drag)
├─ canvas/
│  ├─ floor-editor-canvas  The SVG stage + HTML overlay + all pointer gestures
│  │                       (incl. the single-pointer gesture state machine)
│  ├─ wall                 g[vxFloorWall]: hit line, masked stroke, endpoint handles
│  ├─ opening              g[vxFloorOpening]: swing/slide door & window symbols
│  ├─ furniture            g[vxFloorFurniture]: renders furnitureGlyph() primitives
│  ├─ transform-handles    g[vxFloorTransformHandles]: handles for the single
│  │                       selected element — furniture: 8 resize + rotate;
│  │                       opening: 2 ends (length); text/marker: rotate
│  └─ furniture-glyph.ts   Pure glyph geometry per FurnitureType
└─ ui/
   ├─ floor-editor-toolbar     Tool switch, add menu, undo/redo, floor switcher
   ├─ floor-editor-context-bar Per-tool hints, straighten toggle, opening length, snap
   ├─ floor-editor-side-panel  Property form for the selection + project settings
   └─ floor-marker-properties  ng-template[vxFloorMarkerProperties]: feature fields
                               for the selected marker, rendered by the side panel
```

The store is provided **at the `<vx-floor-editor>` component level**, so multiple
editors on one page are fully isolated.

## Key mechanics (the “feel” — change with care)

- **Screen → model transform**: `svg.getScreenCTM().inverse()` on the pointer event.
  The stage is laid out at **1 px per virtual unit** and positioned by a CSS
  `translate(x, y) scale(zoom)` from the store's `viewport` inside a clipping
  wrapper — a pannable, zoomable canvas like ng-diagram's. `getScreenCTM`
  includes CSS transforms, so there is exactly one coordinate mapping. Viewport
  math (`zoomAround`, `fitViewport`) is pure, in `state/viewport.ts`. The view
  fits the plan on first layout and whenever a plan arrives from outside.
- **Screen-constant sizes**: grab targets are at least 24 px (`minHit` =
  24 / zoom virtual units); hairlines (grid, marquee, handle outlines) set
  `stroke-width` to 1 / zoom. `vector-effect: non-scaling-stroke` is avoided —
  browsers disagree on whether it accounts for CSS transforms.
- **Plan sync**: `FloorEditor` remembers the plan object last exchanged with the
  model and compares by reference, so drag ticks need no deep compare and the
  normalized copy of an incoming plan isn't echoed back as a `planChange`.
  `plansEqual` (deep) only runs for genuinely new incoming plans.
- **Openings cut walls via an SVG `<mask>`**: white canvas rect minus a black
  rotated rect (length × 12) per opening. Wall strokes render with
  `mask="url(#…)"`. Mask ids are per-instance to survive multiple editors per page.
- **Walls** are `<line stroke-width="8" stroke-linecap="round">`; corner joins are
  just overlapping round caps. A transparent 22px-wide twin line underneath is the
  drag hit target.
- **Gesture state machine**: exactly one pointer owns a gesture (`gesturePointer`);
  a move with `buttons === 0` counts as a lost pointerup and cancels; Escape
  cancels with rollback. Click vs drag threshold: 4 virtual units.
- **Undo/redo**: full-plan snapshots, capped at 60. Edits never mutate, so a
  snapshot is just the previous plan reference (no deep clone per edit; opaque
  `FloorMarker.data` needn't be cloneable — the clipboard shares it too).
  Resize/rotate handle drags use the same lazy push + rollback as moves.
  Two subtleties ported from upstream:
  - _lazy push_ — a drag pushes history only on its first >4-unit movement, so
    selection clicks don't spam the stack;
  - _bursts_ — continuous form edits (sliders, typing) share one snapshot per
    `kind:id:fields` key until the selection changes or a pointer touches the
    canvas, so one slider drag = one undo step.
- **Snapping** (three independent mechanisms):
  - grid/custom/off step (`resolveSnap`) applied to placement, drags and nudges;
  - wall endpoints: existing corners win within radius **26**, else axis gravity
    straightens to H/V within **10°** (toggleable);
  - openings project onto the nearest wall within radius **35** and adopt its angle.
- **Shared-corner stretching**: dragging a wall (or its endpoint) also drags
  coincident endpoints of other walls (ε = 0.75) so rooms stretch instead of
  tearing; Alt detaches.
- **Texts and markers are HTML overlay divs** positioned by percentage over the
  SVG (crisp text, `vx-icon` reuse); walls/openings/furniture are SVG.

### Constants cheat-sheet (from upstream)

| Constant             | Value | Meaning                         |
| -------------------- | ----- | ------------------------------- |
| `WALL_THICKNESS`     | 8     | wall stroke; opening cut = 12   |
| `DEFAULT_GRID`       | 20    | grid spacing / default snap     |
| `ENDPOINT_SNAP`      | 26    | wall-corner snap radius         |
| `WALL_SNAP`          | 35    | opening→wall snap radius        |
| `CORNER_ATTACH_EPS`  | 0.75  | shared-corner tolerance         |
| `WALL_AXIS_SNAP_DEG` | 10    | H/V straighten gravity          |
| `DRAG_THRESHOLD`     | 4     | click-vs-drag + lazy history    |
| zoom                 | 0.1–4 | Ctrl+wheel/pinch smooth, ±×1.25 |
| `MIN_HIT_PX`         | 24    | min on-screen grab target       |
| `ROTATE_SNAP_DEG`    | 15    | rotate handle step (Alt = free) |
| `DOUBLE_PRESS_MS`    | 400   | marker double-press → activate  |
| `HISTORY_MAX`        | 60    | undo stack cap                  |

## Tools & interactions

| Tool                      | Gesture                                 | Notes                                                                                                                                            |
| ------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| select                    | click / shift-click / marquee drag      | multi-select; drag moves the group                                                                                                               |
| pan                       | drag                                    | also: Space+drag or middle-drag in any tool                                                                                                      |
| (selection handles)       | drag a handle or the rotate knob        | furniture resize (rotated frame) + rotate; opening ends change its length along the wall; text/marker rotate. Shift = keep aspect, Alt = no snap |
| wall                      | press–drag–release                      | stays active for drawing rooms; endpoint + axis snap                                                                                             |
| door / window             | single click                            | snaps onto nearest wall; returns to select                                                                                                       |
| furniture / text / marker | via “Add” menu, placed at canvas center | returns to select                                                                                                                                |

Keyboard: `Ctrl+Z` / `Ctrl+Shift+Z` / `Ctrl+Y` undo/redo · `Ctrl+C/V/D`
copy/paste/duplicate (clipboard is floor-agnostic; repeated pastes cascade
one grid cell each) · `Delete`/`Backspace` ·
arrows nudge by snap step (`Shift` = full grid cell) · `Escape` cancels
draft → selection → back to the select tool · `1`–`5` pick the tools in
toolbar order (`TOOL_KEYS`), `M`/`T` add a marker/text (`ADD_KEYS`) — off
with `[shortcuts]="false"` · `Space` (held) pans · wheel pans, `Ctrl`+wheel
zooms.

## Testing

Pure layers (geometry, utils, store incl. history) carry the unit tests — the
geometry specs are ported from upstream. Run them with
`npx nx test components --testFile=floor-editor`.

## Deliberately out of scope

Home Assistant integration (entities, live state, animated-by-sensor openings,
trackers, tap actions) and whole-plan display rotation.
