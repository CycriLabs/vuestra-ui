import { computed, Injectable, signal } from '@angular/core';
import {
  applyDelta,
  elementsInRect,
  Rect,
  Sel,
  selKey,
  SelKind,
  OrigPos,
  WALL_SNAP,
} from '../geometry/geometry';
import { snapToWall } from '../geometry/opening-snap';
import {
  DEFAULT_GRID,
  DEFAULT_MARKER_ICON,
  DEFAULT_OPENING_LENGTH,
  Floor,
  FloorMarker,
  FloorPlan,
  FloorText,
  Furniture,
  FURNITURE_DEFAULT_SIZE,
  FurnitureType,
  Opening,
  OpeningType,
  Wall,
} from '../model/floor-plan.types';
import {
  emptyPlan,
  gridPercentToSnap,
  makeFloor,
  normalizePlan,
  resolveSnap,
  snapToGridPercent,
  uid,
} from '../model/floor-plan.utils';
import { DragHistoryToken, PlanHistory } from './history';
import { Viewport, zoomAround } from './viewport';

export type EditorTool = 'select' | 'pan' | 'wall' | 'door' | 'window';

export interface DraftWall {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

type FloorElement = Wall | Opening | FloorText | Furniture | FloorMarker;

const KIND_TO_ARRAY: Record<SelKind, keyof Floor> = {
  wall: 'walls',
  opening: 'openings',
  text: 'texts',
  furniture: 'furniture',
  marker: 'markers',
};

interface ClipboardData {
  walls: Wall[];
  openings: Opening[];
  texts: FloorText[];
  furniture: Furniture[];
  markers: FloorMarker[];
}

/** Marker properties applied to markers created with the marker tool. */
export type FloorMarkerDefaults = Partial<Omit<FloorMarker, 'id' | 'x' | 'y'>>;

/**
 * All editor state and every mutation, as signals. Provided per
 * `<vx-floor-editor>` instance so multiple editors stay isolated.
 *
 * Mutations funnel through two paths: `commit*` (history snapshot + set —
 * discrete edits) and `emit*` (set only — live drag/slider ticks, whose
 * history is handled by a burst key or a lazy drag push).
 */
@Injectable()
export class FloorEditorStore {
  private readonly planState = signal<FloorPlan>(emptyPlan());
  readonly plan = this.planState.asReadonly();

  /**
   * View-only mode (`<vx-floor-viewer>`): the canvas only pans, zooms and
   * selects markers; no element can be edited.
   */
  readonly readonly = signal(false);
  readonly activeFloorId = signal<string>('');
  readonly tool = signal<EditorTool>('select');
  readonly selection = signal<Sel[]>([]);
  /** Pan offset (screen px) and zoom (px per virtual unit) of the canvas. */
  readonly viewport = signal<Viewport>({ x: 0, y: 0, zoom: 1 });
  readonly zoom = computed(() => this.viewport().zoom);
  /** Space is held: a left-drag pans instead of using the active tool. */
  readonly panKey = signal(false);
  /** Bumped when a plan arrives from outside, so the canvas re-fits it. */
  readonly externalPlans = signal(0);
  readonly draftWall = signal<DraftWall | null>(null);
  readonly marquee = signal<Rect | null>(null);
  readonly freeWalls = signal(false);
  readonly defaultOpeningLength = signal(DEFAULT_OPENING_LENGTH);
  /** Properties of markers created with the marker tool, e.g. an icon. */
  readonly markerDefaults = signal<FloorMarkerDefaults>({});

  private readonly history = new PlanHistory();
  readonly canUndo = this.history.canUndo;
  readonly canRedo = this.history.canRedo;

  private clipboard: ClipboardData | null = null;
  /** Pastes since the last copy; each one lands one grid cell further. */
  private pasteCount = 0;

  readonly grid = computed(() => this.planState().grid ?? DEFAULT_GRID);
  readonly snapStep = computed(() =>
    resolveSnap(this.planState().snap, this.grid())
  );
  readonly activeFloor = computed<Floor>(() => {
    const p = this.planState();
    return p.floors.find(f => f.id === this.activeFloorId()) ?? p.floors[0];
  });
  readonly selectedKeys = computed(() => new Set(this.selection().map(selKey)));
  /** The single selected element, or null for empty/multi selection. */
  readonly selectedOne = computed<Sel | null>(() => {
    const sel = this.selection();
    return sel.length === 1 ? sel[0] : null;
  });

  /** Apply the effective snap step to a coordinate. */
  snap(v: number): number {
    const s = this.snapStep();
    return s > 0 ? Math.round(v / s) * s : v;
  }

  isSelected(kind: SelKind, id: string): boolean {
    return this.selectedKeys().has(`${kind}:${id}`);
  }

  findElement(sel: Sel): FloorElement | null {
    const arr = this.activeFloor()[KIND_TO_ARRAY[sel.kind]] as FloorElement[];
    return arr.find(el => el.id === sel.id) ?? null;
  }

  // ---- external plan sync ---------------------------------------------------

  /** Replace the plan. `external` resets history/selection (edit from outside). */
  setPlan(plan: Partial<FloorPlan> | null | undefined, external = false): void {
    const p = normalizePlan(plan);
    this.planState.set(p);
    if (external) {
      this.history.clear();
      this.selection.set([]);
      this.draftWall.set(null);
      this.marquee.set(null);
      this.externalPlans.update(n => n + 1);
    }
    this.ensureActiveFloor(true);
  }

  private ensureActiveFloor(useDefault = false): void {
    const p = this.planState();
    if (p.floors.some(f => f.id === this.activeFloorId())) return;
    const fallback =
      useDefault &&
      p.defaultFloor &&
      p.floors.some(f => f.id === p.defaultFloor)
        ? p.defaultFloor
        : p.floors[0].id;
    this.activeFloorId.set(fallback);
  }

  // ---- commit / emit ----------------------------------------------------------

  /** Discrete plan-level edit; `live` groups consecutive edits of the same fields. */
  updatePlan(patch: Partial<FloorPlan>, live = false): void {
    const key = live
      ? `plan::${Object.keys(patch).sort().join(',')}`
      : undefined;
    this.history.push(this.planState(), key);
    this.planState.set({ ...this.planState(), ...patch });
  }

  /**
   * Change the grid, preserving a custom snap step's *percentage* of it so
   * "half a cell" stays half a cell.
   */
  setGrid(grid: number): void {
    const g = Math.max(1, grid);
    const snap = this.planState().snap;
    const patch: Partial<FloorPlan> = { grid: g };
    if (snap != null && snap > 0) {
      patch.snap = gridPercentToSnap(snapToGridPercent(snap, this.grid()), g);
    }
    this.updatePlan(patch, true);
  }

  private withActiveFloor(patch: Partial<Floor>): FloorPlan {
    const p = this.planState();
    const id = this.activeFloor().id;
    return {
      ...p,
      floors: p.floors.map(f => (f.id === id ? { ...f, ...patch } : f)),
    };
  }

  /** Live (no-history) patch of the active floor — drags push history lazily. */
  emitFloor(patch: Partial<Floor>): void {
    this.planState.set(this.withActiveFloor(patch));
  }

  /** Discrete patch of the active floor, one history snapshot. */
  commitFloor(patch: Partial<Floor>, burstKey?: string): void {
    this.history.push(this.planState(), burstKey);
    this.emitFloor(patch);
  }

  /**
   * Set the background image of a floor, also if it is not the active one
   * anymore (e.g. after an upload). One history snapshot.
   */
  setFloorImage(floorId: string, image: string | undefined): void {
    const plan = this.planState();
    if (!plan.floors.some(f => f.id === floorId)) return;
    this.history.push(plan);
    this.planState.set({
      ...plan,
      floors: plan.floors.map(f => (f.id === floorId ? { ...f, image } : f)),
    });
  }

  // ---- undo / redo ------------------------------------------------------------

  undo(): void {
    this.restore(this.history.undo(this.planState()));
  }

  redo(): void {
    this.restore(this.history.redo(this.planState()));
  }

  private restore(plan: FloorPlan | null): void {
    if (!plan) return;
    this.planState.set(plan);
    this.selection.set([]);
    this.ensureActiveFloor();
  }

  /** End the current live-edit burst (pointer touched the canvas, selection changed…). */
  endBurst(): void {
    this.history.endBurst();
  }

  /** Lazy history push on a drag's first effective movement. */
  pushDragHistory(): DragHistoryToken {
    return this.history.beginDrag(this.planState());
  }

  /** Roll a cancelled drag back to its pre-drag snapshot. */
  cancelDrag(token: DragHistoryToken | null): void {
    if (!token) return;
    const snapshot = this.history.rollback(token);
    if (snapshot) this.planState.set(snapshot);
  }

  /** Switch the tool; drops a half-drawn wall and an open marquee. */
  setTool(tool: EditorTool): void {
    this.tool.set(tool);
    this.draftWall.set(null);
    this.marquee.set(null);
  }

  // ---- selection ----------------------------------------------------------------

  selectOne(sel: Sel): void {
    this.selection.set([sel]);
    this.endBurst();
  }

  toggleSelected(sel: Sel): void {
    const key = selKey(sel);
    const cur = this.selection();
    this.selection.set(
      cur.some(s => selKey(s) === key)
        ? cur.filter(s => selKey(s) !== key)
        : [...cur, sel]
    );
    this.endBurst();
  }

  clearSelection(): void {
    if (this.selection().length) this.selection.set([]);
    this.endBurst();
  }

  /** Resolve a marquee rect into a selection (`add` merges with the current one). */
  applyMarquee(rect: Rect, add: boolean): void {
    const hits = elementsInRect(this.activeFloor(), rect);
    if (!add) {
      this.selection.set(hits);
      return;
    }
    const seen = new Set(this.selection().map(selKey));
    this.selection.set([
      ...this.selection(),
      ...hits.filter(h => !seen.has(selKey(h))),
    ]);
  }

  /** Position snapshots of the current selection, for group drags and nudges. */
  snapshotSelection(): Map<string, OrigPos> {
    const f = this.activeFloor();
    const out = new Map<string, OrigPos>();
    for (const s of this.selection()) {
      if (s.kind === 'wall') {
        const w = f.walls.find(x => x.id === s.id);
        if (w) {
          out.set(selKey(s), {
            kind: 'wall',
            x1: w.x1,
            y1: w.y1,
            x2: w.x2,
            y2: w.y2,
          });
        }
      } else {
        const el = this.findElement(s) as { x: number; y: number } | null;
        if (el) out.set(selKey(s), { kind: 'pt', x: el.x, y: el.y });
      }
    }
    return out;
  }

  // ---- element CRUD ---------------------------------------------------------------

  addWall(x1: number, y1: number, x2: number, y2: number): void {
    const wall: Wall = { id: uid('wall'), x1, y1, x2, y2 };
    this.commitFloor({ walls: [...this.activeFloor().walls, wall] });
    this.selection.set([{ kind: 'wall', id: wall.id }]);
    // The wall tool stays active so rooms can be drawn stroke by stroke.
  }

  /** Place a door/window: snaps onto the nearest wall and adopts its angle. */
  addOpening(type: OpeningType, x: number, y: number): void {
    const f = this.activeFloor();
    const hit = snapToWall(x, y, f.walls, WALL_SNAP);
    const opening: Opening = {
      id: uid('op'),
      type,
      x: hit?.x ?? this.snap(x),
      y: hit?.y ?? this.snap(y),
      length: this.defaultOpeningLength(),
      angle: hit?.angle ?? 0,
    };
    this.commitFloor({ openings: [...f.openings, opening] });
    this.finishPlacement({ kind: 'opening', id: opening.id });
  }

  addFurniture(type: FurnitureType): void {
    const size = FURNITURE_DEFAULT_SIZE[type];
    const furniture: Furniture = {
      id: uid('furn'),
      type,
      x: this.snap(this.planState().width / 2),
      y: this.snap(this.planState().height / 2),
      w: size.w,
      h: size.h,
    };
    this.commitFloor({
      furniture: [...this.activeFloor().furniture, furniture],
    });
    this.finishPlacement({ kind: 'furniture', id: furniture.id });
  }

  addText(text = 'Label'): void {
    const t: FloorText = {
      id: uid('text'),
      x: this.snap(this.planState().width / 2),
      y: this.snap(this.planState().height / 2),
      text,
    };
    this.commitFloor({ texts: [...this.activeFloor().texts, t] });
    this.finishPlacement({ kind: 'text', id: t.id });
  }

  /** Add a marker; `markerDefaults` apply unless the marker overrides them. */
  addMarker(marker: Partial<FloorMarker> = {}): void {
    const m: FloorMarker = {
      id: uid('marker'),
      x: marker.x ?? this.snap(this.planState().width / 2),
      y: marker.y ?? this.snap(this.planState().height / 2),
      icon: DEFAULT_MARKER_ICON,
      ...this.markerDefaults(),
      ...marker,
    };
    this.commitFloor({ markers: [...this.activeFloor().markers, m] });
    this.finishPlacement({ kind: 'marker', id: m.id });
  }

  private finishPlacement(sel: Sel): void {
    this.selection.set([sel]);
    this.tool.set('select');
  }

  /**
   * Patch one element. `live` edits (slider/typing ticks) share one history
   * snapshot per `kind:id:fields` burst.
   */
  updateElement(
    kind: SelKind,
    id: string,
    patch: Partial<FloorElement>,
    live = false
  ): void {
    const burst = live
      ? `${kind}:${id}:${Object.keys(patch).sort().join(',')}`
      : undefined;
    this.commitFloor(this.elementPatch(kind, id, patch), burst);
  }

  /** Live (no-history) patch of one element — handle drags push lazily. */
  emitElement(kind: SelKind, id: string, patch: Partial<FloorElement>): void {
    this.emitFloor(this.elementPatch(kind, id, patch));
  }

  private elementPatch(
    kind: SelKind,
    id: string,
    patch: Partial<FloorElement>
  ): Partial<Floor> {
    const arrKey = KIND_TO_ARRAY[kind];
    const arr = this.activeFloor()[arrKey] as FloorElement[];
    return {
      [arrKey]: arr.map(el => (el.id === id ? { ...el, ...patch } : el)),
    };
  }

  deleteSelected(): void {
    const keys = this.selectedKeys();
    if (!keys.size) return;
    const f = this.activeFloor();
    const keep = <T extends { id: string }>(kind: SelKind, arr: T[]) =>
      arr.filter(el => !keys.has(`${kind}:${el.id}`));
    this.commitFloor({
      walls: keep('wall', f.walls),
      openings: keep('opening', f.openings),
      texts: keep('text', f.texts),
      furniture: keep('furniture', f.furniture),
      markers: keep('marker', f.markers),
    });
    this.selection.set([]);
  }

  // ---- clipboard --------------------------------------------------------------------

  copy(): void {
    const keys = this.selectedKeys();
    if (!keys.size) return;
    const f = this.activeFloor();
    // Elements are immutable, so the clipboard can hold them by reference.
    const pick = <T extends { id: string }>(kind: SelKind, arr: T[]) =>
      arr.filter(el => keys.has(`${kind}:${el.id}`));
    this.pasteCount = 0;
    this.clipboard = {
      walls: pick('wall', f.walls),
      openings: pick('opening', f.openings),
      texts: pick('text', f.texts),
      furniture: pick('furniture', f.furniture),
      markers: pick('marker', f.markers),
    };
  }

  /**
   * Paste with fresh ids, one grid cell down-right of the previous paste so
   * repeated pastes cascade instead of stacking; works across floors.
   */
  paste(): void {
    const clip = this.clipboard;
    if (!clip) return;
    const d = this.grid() * ++this.pasteCount;
    const f = this.activeFloor();
    const sel: Sel[] = [];
    // Shallow copies: an opaque `FloorMarker.data` payload is shared, not cloned.
    const cloned = <T extends { id: string }>(kind: SelKind, arr: T[]): T[] =>
      arr.map(el => {
        const id = uid(kind);
        sel.push({ kind, id });
        if ('x' in el) {
          const pt = el as unknown as { x: number; y: number };
          return { ...el, id, x: pt.x + d, y: pt.y + d };
        }
        const w = el as unknown as Wall;
        return {
          ...el,
          id,
          x1: w.x1 + d,
          y1: w.y1 + d,
          x2: w.x2 + d,
          y2: w.y2 + d,
        };
      });
    this.commitFloor({
      walls: [...f.walls, ...cloned('wall', clip.walls)],
      openings: [...f.openings, ...cloned('opening', clip.openings)],
      texts: [...f.texts, ...cloned('text', clip.texts)],
      furniture: [...f.furniture, ...cloned('furniture', clip.furniture)],
      markers: [...f.markers, ...cloned('marker', clip.markers)],
    });
    this.selection.set(sel);
  }

  /** Copy + paste in one step, leaving the clipboard as it was. */
  duplicate(): void {
    if (!this.selectedKeys().size) return;
    const before = { clipboard: this.clipboard, pasteCount: this.pasteCount };
    this.copy();
    this.paste();
    if (before.clipboard) {
      this.clipboard = before.clipboard;
      this.pasteCount = before.pasteCount;
    }
  }

  // ---- nudge --------------------------------------------------------------------------

  /** Arrow-key move by the snap step (or 1 when free); `big` = a full grid cell. */
  nudge(dx: number, dy: number, big = false): void {
    if (!this.selection().length) return;
    const base = this.snapStep();
    const step = big ? this.grid() : base > 0 ? base : 1;
    const orig = this.snapshotSelection();
    if (!orig.size) return;
    this.commitFloor(
      applyDelta(this.activeFloor(), dx * step, dy * step, orig)
    );
  }

  // ---- floors -----------------------------------------------------------------------------

  /** New floor seeded with a copy of the current floor's walls (fresh ids). */
  addFloor(): void {
    const p = this.planState();
    const walls = this.activeFloor().walls.map(w => ({
      ...w,
      id: uid('wall'),
    }));
    const floor = makeFloor(`Floor ${p.floors.length + 1}`, walls);
    this.history.push(p);
    this.planState.set({ ...p, floors: [...p.floors, floor] });
    this.switchFloor(floor.id);
  }

  switchFloor(id: string): void {
    if (!this.planState().floors.some(f => f.id === id)) return;
    this.activeFloorId.set(id);
    this.selection.set([]);
    this.draftWall.set(null);
    this.marquee.set(null);
    this.endBurst();
  }

  renameFloor(name: string): void {
    this.commitFloor({ name }, `floor:${this.activeFloor().id}:name`);
  }

  deleteFloor(): void {
    const p = this.planState();
    if (p.floors.length <= 1) return;
    const id = this.activeFloor().id;
    this.history.push(p);
    this.planState.set({ ...p, floors: p.floors.filter(f => f.id !== id) });
    this.switchFloor(this.planState().floors[0].id);
  }

  // ---- viewport ---------------------------------------------------------------------------------

  /** Zoom to `zoom` (clamped) keeping the screen point (ax, ay) fixed. */
  zoomAt(zoom: number, ax: number, ay: number): void {
    this.viewport.update(v => zoomAround(v, zoom, ax, ay));
  }

  panBy(dx: number, dy: number): void {
    this.viewport.update(v => ({ ...v, x: v.x + dx, y: v.y + dy }));
  }
}
