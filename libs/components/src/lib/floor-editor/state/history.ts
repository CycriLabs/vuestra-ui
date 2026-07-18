import { signal } from '@angular/core';
import { FloorPlan } from '../model/floor-plan.types';

export const HISTORY_MAX = 60;

/**
 * Handle to the history entry a drag pushed, for identity-based rollback when
 * the gesture is cancelled (Escape / lost pointer) instead of finished.
 */
export interface DragHistoryToken {
  snapshot: FloorPlan;
  priorFuture: FloorPlan[];
}

/**
 * Snapshot-based undo/redo for the whole plan.
 *
 * The store never mutates a plan in place (every edit spreads a new object),
 * so snapshots are kept by reference — no deep cloning per edit, which keeps
 * large plans (e.g. data-URL floor images) cheap and lets `FloorMarker.data`
 * hold values `structuredClone` cannot copy.
 *
 * Continuous edits (sliders, typing, drag ticks) pass a `burstKey`; consecutive
 * pushes sharing the key collapse into the first snapshot, so one slider drag
 * is one undo step. Any discrete push, undo/redo, or `endBurst()` ends the
 * burst.
 */
export class PlanHistory {
  private past: FloorPlan[] = [];
  private future: FloorPlan[] = [];
  private burstKey: string | null = null;

  private readonly undoable = signal(false);
  private readonly redoable = signal(false);
  readonly canUndo = this.undoable.asReadonly();
  readonly canRedo = this.redoable.asReadonly();

  push(current: FloorPlan, burstKey?: string): void {
    if (burstKey && this.burstKey === burstKey) return;
    this.burstKey = burstKey ?? null;
    this.past.push(current);
    if (this.past.length > HISTORY_MAX) {
      this.past.splice(0, this.past.length - HISTORY_MAX);
    }
    this.future = [];
    this.sync();
  }

  /** End the current live-edit burst; the next live edit gets a fresh snapshot. */
  endBurst(): void {
    this.burstKey = null;
  }

  /**
   * Push the pre-drag snapshot and remember enough to roll it back. Called on
   * the first effective movement of a drag (lazy push), so selection clicks
   * never reach the history.
   */
  beginDrag(current: FloorPlan): DragHistoryToken {
    const token: DragHistoryToken = {
      snapshot: current,
      priorFuture: this.future,
    };
    this.burstKey = null;
    this.past.push(token.snapshot);
    if (this.past.length > HISTORY_MAX) {
      this.past.splice(0, this.past.length - HISTORY_MAX);
    }
    this.future = [];
    this.sync();
    return token;
  }

  /**
   * Undo a cancelled drag: drop its history entry (matched by identity) and
   * restore the redo stack it cleared. Returns the pre-drag snapshot to
   * restore, or null when other edits have stacked on top in the meantime.
   */
  rollback(token: DragHistoryToken): FloorPlan | null {
    if (this.past[this.past.length - 1] !== token.snapshot) return null;
    this.past.pop();
    this.future = token.priorFuture;
    this.sync();
    return token.snapshot;
  }

  undo(current: FloorPlan): FloorPlan | null {
    const prev = this.past.pop();
    if (!prev) return null;
    this.future.push(current);
    this.burstKey = null;
    this.sync();
    return prev;
  }

  redo(current: FloorPlan): FloorPlan | null {
    const next = this.future.pop();
    if (!next) return null;
    this.past.push(current);
    this.burstKey = null;
    this.sync();
    return next;
  }

  /** Drop everything, e.g. when the plan is replaced from outside. */
  clear(): void {
    this.past = [];
    this.future = [];
    this.burstKey = null;
    this.sync();
  }

  private sync(): void {
    this.undoable.set(this.past.length > 0);
    this.redoable.set(this.future.length > 0);
  }
}
