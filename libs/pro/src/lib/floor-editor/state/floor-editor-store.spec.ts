import { FloorPlan } from '../model/floor-plan.types';
import { emptyPlan, makeFloor } from '../model/floor-plan.utils';
import { FloorEditorStore } from './floor-editor-store';

function planWithWall(): FloorPlan {
  const p = emptyPlan();
  p.floors[0].walls.push({ id: 'w1', x1: 0, y1: 0, x2: 200, y2: 0 });
  return p;
}

describe('FloorEditorStore', () => {
  let store: FloorEditorStore;

  beforeEach(() => {
    store = new FloorEditorStore();
    store.setPlan(planWithWall(), true);
  });

  it('normalizes and selects the active floor on external set', () => {
    expect(store.activeFloor().walls).toHaveLength(1);
    expect(store.activeFloorId()).toBe(store.plan().floors[0].id);
    expect(store.canUndo()).toBe(false);
  });

  it('respects defaultFloor on external set', () => {
    const p = emptyPlan();
    p.floors.push(makeFloor('Upstairs'));
    p.defaultFloor = p.floors[1].id;
    store.setPlan(p, true);
    expect(store.activeFloorId()).toBe(p.floors[1].id);
  });

  describe('walls & undo/redo', () => {
    it('adds a wall, selects it and keeps the wall tool active', () => {
      store.tool.set('wall');
      store.addWall(0, 0, 100, 0);
      expect(store.activeFloor().walls).toHaveLength(2);
      expect(store.selection()).toEqual([
        { kind: 'wall', id: store.activeFloor().walls[1].id },
      ]);
      expect(store.tool()).toBe('wall');
    });

    it('undo/redo round-trips', () => {
      store.addWall(0, 0, 100, 0);
      expect(store.canUndo()).toBe(true);
      store.undo();
      expect(store.activeFloor().walls).toHaveLength(1);
      expect(store.canRedo()).toBe(true);
      store.redo();
      expect(store.activeFloor().walls).toHaveLength(2);
    });
  });

  describe('openings', () => {
    it('snaps a new opening onto the nearest wall and returns to select', () => {
      store.tool.set('door');
      store.addOpening('door', 100, 10);
      const o = store.activeFloor().openings[0];
      expect(o).toMatchObject({ x: 100, y: 0, angle: 0, type: 'door' });
      expect(store.tool()).toBe('select');
      expect(store.selection()).toEqual([{ kind: 'opening', id: o.id }]);
    });

    it('falls back to grid placement away from walls', () => {
      store.addOpening('window', 503, 400);
      expect(store.activeFloor().openings[0]).toMatchObject({ x: 500, y: 400 });
    });
  });

  describe('live edits (bursts)', () => {
    it('collapses consecutive edits of the same fields into one undo step', () => {
      const id = store.activeFloor().walls[0].id;
      store.updateElement('wall', id, { x2: 210 }, true);
      store.updateElement('wall', id, { x2: 220 }, true);
      store.updateElement('wall', id, { x2: 230 }, true);
      store.undo();
      expect(store.activeFloor().walls[0].x2).toBe(200);
      expect(store.canUndo()).toBe(false);
    });

    it('a new burst starts after endBurst()', () => {
      const id = store.activeFloor().walls[0].id;
      store.updateElement('wall', id, { x2: 210 }, true);
      store.endBurst();
      store.updateElement('wall', id, { x2: 220 }, true);
      store.undo();
      expect(store.activeFloor().walls[0].x2).toBe(210);
    });
  });

  describe('drag history', () => {
    it('pushes lazily and rolls back on cancel', () => {
      const token = store.pushDragHistory();
      store.emitFloor({
        walls: [{ id: 'w1', x1: 50, y1: 50, x2: 250, y2: 50 }],
      });
      expect(store.activeFloor().walls[0].x1).toBe(50);
      store.cancelDrag(token);
      expect(store.activeFloor().walls[0].x1).toBe(0);
      expect(store.canUndo()).toBe(false);
    });

    it('keeps the history entry when the drag completes', () => {
      store.pushDragHistory();
      store.emitFloor({
        walls: [{ id: 'w1', x1: 50, y1: 50, x2: 250, y2: 50 }],
      });
      store.undo();
      expect(store.activeFloor().walls[0].x1).toBe(0);
    });
  });

  describe('selection', () => {
    it('toggles and clears', () => {
      store.selectOne({ kind: 'wall', id: 'w1' });
      store.toggleSelected({ kind: 'wall', id: 'w1' });
      expect(store.selection()).toEqual([]);
      store.toggleSelected({ kind: 'wall', id: 'w1' });
      expect(store.isSelected('wall', 'w1')).toBe(true);
      store.clearSelection();
      expect(store.selection()).toEqual([]);
    });

    it('marquee selects walls by midpoint, additively on demand', () => {
      store.applyMarquee({ x0: 0, y0: -10, x1: 250, y1: 10 }, false);
      expect(store.selection()).toEqual([{ kind: 'wall', id: 'w1' }]);
      store.addMarker({ x: 500, y: 500 });
      const markerId = store.activeFloor().markers[0].id;
      store.applyMarquee({ x0: 450, y0: 450, x1: 550, y1: 550 }, true);
      // paste-like additive merge keeps the marker selection from placement
      expect(
        store.selection().some(s => s.kind === 'marker' && s.id === markerId)
      ).toBe(true);
    });
  });

  describe('clipboard', () => {
    it('copies, pastes with fresh ids and a one-grid-cell offset', () => {
      store.selectOne({ kind: 'wall', id: 'w1' });
      store.copy();
      store.paste();
      const walls = store.activeFloor().walls;
      expect(walls).toHaveLength(2);
      expect(walls[1].id).not.toBe('w1');
      expect(walls[1]).toMatchObject({ x1: 20, y1: 20, x2: 220, y2: 20 });
      expect(store.selection()).toEqual([{ kind: 'wall', id: walls[1].id }]);
    });

    it('pastes across floors', () => {
      store.selectOne({ kind: 'wall', id: 'w1' });
      store.copy();
      store.addFloor();
      const before = store.activeFloor().walls.length;
      store.paste();
      expect(store.activeFloor().walls).toHaveLength(before + 1);
    });

    it('cascades repeated pastes; a new copy restarts the offset', () => {
      store.selectOne({ kind: 'wall', id: 'w1' });
      store.copy();
      store.paste();
      store.paste();
      expect(store.activeFloor().walls[2]).toMatchObject({ x1: 40, y1: 40 });
      store.selectOne({ kind: 'wall', id: 'w1' });
      store.copy();
      store.paste();
      expect(store.activeFloor().walls[3]).toMatchObject({ x1: 20, y1: 20 });
    });

    it('shares opaque marker data instead of cloning it', () => {
      const data = { onOpen: () => 'not structured-cloneable' };
      store.addMarker({ data });
      store.copy();
      store.paste();
      const markers = store.activeFloor().markers;
      expect(markers).toHaveLength(2);
      expect(markers[1].data).toBe(data);
    });

    it('duplicate keeps the clipboard', () => {
      store.selectOne({ kind: 'wall', id: 'w1' });
      store.copy();
      store.addText();
      store.duplicate();
      expect(store.activeFloor().texts).toHaveLength(2);
      store.paste();
      expect(store.activeFloor().walls).toHaveLength(2);
    });
  });

  describe('emitElement', () => {
    it('patches one element without touching the history', () => {
      store.emitElement('wall', 'w1', { x2: 300 });
      expect(store.activeFloor().walls[0].x2).toBe(300);
      expect(store.canUndo()).toBe(false);
    });
  });

  describe('history snapshots', () => {
    it('undoes edits of elements holding non-cloneable data', () => {
      store.addMarker({ data: { fn: () => 1 } });
      store.updateElement('marker', store.activeFloor().markers[0].id, {
        label: 'x',
      });
      store.undo();
      expect(store.activeFloor().markers[0].label).toBeUndefined();
    });
  });

  describe('nudge', () => {
    it('moves by the snap step, or a full grid cell with big', () => {
      store.selectOne({ kind: 'wall', id: 'w1' });
      store.nudge(1, 0);
      expect(store.activeFloor().walls[0].x1).toBe(20);
      store.nudge(0, 1, true);
      expect(store.activeFloor().walls[0].y1).toBe(20);
    });

    it('moves by 1 when snapping is off', () => {
      store.updatePlan({ snap: 0 });
      store.selectOne({ kind: 'wall', id: 'w1' });
      store.nudge(-1, 0);
      expect(store.activeFloor().walls[0].x1).toBe(-1);
    });
  });

  describe('floors', () => {
    it('adds a floor seeded with copies of the current walls', () => {
      store.addFloor();
      expect(store.plan().floors).toHaveLength(2);
      const f2 = store.activeFloor();
      expect(f2.walls).toHaveLength(1);
      expect(f2.walls[0].id).not.toBe('w1');
      expect(store.selection()).toEqual([]);
    });

    it('never deletes the last floor', () => {
      store.deleteFloor();
      expect(store.plan().floors).toHaveLength(1);
    });

    it('deletes a floor and falls back to the first', () => {
      store.addFloor();
      store.deleteFloor();
      expect(store.plan().floors).toHaveLength(1);
      expect(store.activeFloorId()).toBe(store.plan().floors[0].id);
    });
  });

  describe('grid & zoom', () => {
    it('rescales a custom snap step when the grid changes', () => {
      store.updatePlan({ snap: 10 }); // 50% of grid 20
      store.setGrid(40);
      expect(store.plan().snap).toBe(20); // still 50%
    });

    it('zooms around a screen point and pans', () => {
      store.zoomAt(2, 100, 100);
      expect(store.viewport()).toEqual({ x: -100, y: -100, zoom: 2 });
      store.panBy(30, -10);
      expect(store.viewport()).toEqual({ x: -70, y: -110, zoom: 2 });
      store.zoomAt(100, 0, 0);
      expect(store.zoom()).toBe(4);
    });

    it('signals external plans so the view can re-fit', () => {
      const before = store.externalPlans();
      store.setPlan(planWithWall(), true);
      expect(store.externalPlans()).toBe(before + 1);
      store.addWall(0, 0, 10, 0);
      expect(store.externalPlans()).toBe(before + 1);
    });
  });

  it('deleteSelected removes every selected element kind', () => {
    store.addMarker({});
    store.addText('hi');
    store.selection.set([
      { kind: 'wall', id: 'w1' },
      { kind: 'marker', id: store.activeFloor().markers[0].id },
      { kind: 'text', id: store.activeFloor().texts[0].id },
    ]);
    store.deleteSelected();
    const f = store.activeFloor();
    expect(f.walls).toHaveLength(0);
    expect(f.markers).toHaveLength(0);
    expect(f.texts).toHaveLength(0);
    expect(store.selection()).toEqual([]);
  });

  describe('marker defaults', () => {
    it('applies the defaults to new markers', () => {
      store.markerDefaults.set({ icon: 'chair', size: 28 });
      store.addMarker();
      expect(store.activeFloor().markers[0]).toMatchObject({
        icon: 'chair',
        size: 28,
      });
    });

    it('lets the added marker override the defaults', () => {
      store.markerDefaults.set({ icon: 'chair', label: 'Desk' });
      store.addMarker({ icon: 'place' });
      expect(store.activeFloor().markers[0]).toMatchObject({
        icon: 'place',
        label: 'Desk',
      });
    });
  });
});
