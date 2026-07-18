import { Floor, FloorPlan } from './floor-plan.types';
import {
  emptyPlan,
  gridPercentToSnap,
  makeFloor,
  normalizePlan,
  plansEqual,
  resolveSnap,
  snapToGridPercent,
  uid,
} from './floor-plan.utils';

describe('uid', () => {
  it('prefixes and produces distinct ids', () => {
    const a = uid('wall');
    const b = uid('wall');
    expect(a).toMatch(/^wall_/);
    expect(a).not.toBe(b);
  });
});

describe('emptyPlan / makeFloor', () => {
  it('creates a plan with one empty floor', () => {
    const p = emptyPlan();
    expect(p.floors).toHaveLength(1);
    expect(p.floors[0].walls).toEqual([]);
    expect(p.floors[0].markers).toEqual([]);
  });

  it('seeds walls into a new floor', () => {
    const f = makeFloor('F2', [{ id: 'w', x1: 0, y1: 0, x2: 1, y2: 1 }]);
    expect(f.walls).toHaveLength(1);
    expect(f.name).toBe('F2');
  });
});

describe('normalizePlan', () => {
  it('backfills missing element arrays', () => {
    const p = normalizePlan({
      width: 500,
      height: 300,
      floors: [{ id: 'f', name: 'F', walls: [] } as unknown as Floor],
    });
    expect(p.floors[0].openings).toEqual([]);
    expect(p.floors[0].texts).toEqual([]);
    expect(p.floors[0].furniture).toEqual([]);
    expect(p.floors[0].markers).toEqual([]);
  });

  it('guarantees at least one floor', () => {
    const p = normalizePlan({ width: 500, height: 300, floors: [] });
    expect(p.floors).toHaveLength(1);
  });

  it('falls back to default canvas size', () => {
    const p = normalizePlan(null);
    expect(p.width).toBe(1000);
    expect(p.height).toBe(600);
  });
});

describe('plansEqual', () => {
  const base: FloorPlan = {
    width: 1000,
    height: 600,
    floors: [makeFloor('F')],
  };

  it('treats a missing key and an undefined value as equal', () => {
    expect(plansEqual({ ...base, snap: undefined }, base)).toBe(true);
  });

  it('detects nested differences', () => {
    const other = structuredClone(base);
    other.floors[0].walls.push({ id: 'w', x1: 0, y1: 0, x2: 1, y2: 1 });
    expect(plansEqual(base, other)).toBe(false);
  });

  it('compares arrays by position', () => {
    expect(plansEqual([1, 2], [2, 1])).toBe(false);
    expect(plansEqual([1, 2], [1, 2])).toBe(true);
  });
});

describe('snap resolution', () => {
  it('follows the grid when unset', () => {
    expect(resolveSnap(undefined, 20)).toBe(20);
    expect(resolveSnap(null, 20)).toBe(20);
  });

  it('0 means free placement', () => {
    expect(resolveSnap(0, 20)).toBe(0);
  });

  it('a custom value is absolute', () => {
    expect(resolveSnap(10, 20)).toBe(10);
  });

  it('round-trips through the percent form', () => {
    expect(snapToGridPercent(10, 20)).toBe(50);
    expect(gridPercentToSnap(50, 20)).toBe(10);
  });

  it('clamps the custom step to at least 1', () => {
    expect(gridPercentToSnap(0, 20)).toBe(1);
  });
});
