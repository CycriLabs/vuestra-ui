import { computed, signal } from '@angular/core';

const DEFAULT_LIMIT = 100;

/**
 * Undo/redo stack of immutable snapshots. `record` is called with the state
 * *before* a change; consecutive records with the same `group` within
 * `groupWindow` ms are merged (e.g. typing).
 *
 * Unlike ngxtension's `signalHistory`, which records every change of a single
 * signal via an effect, recording is explicit: the owner decides which changes
 * are undo steps (programmatic updates like loading are not), merges
 * continuous edits and can snapshot state spread over several signals.
 */
export class History<T> {
  private readonly past = signal<T[]>([]);
  private readonly future = signal<T[]>([]);
  private lastGroup: { key: string; time: number } | null = null;

  readonly canUndo = computed(() => this.past().length > 0);
  readonly canRedo = computed(() => this.future().length > 0);

  constructor(
    private readonly limit = DEFAULT_LIMIT,
    private readonly groupWindow = 1000
  ) {}

  record(previous: T, group?: string) {
    const now = Date.now();
    if (
      group &&
      this.lastGroup?.key === group &&
      now - this.lastGroup.time < this.groupWindow
    ) {
      this.lastGroup.time = now;
      return;
    }
    this.lastGroup = group ? { key: group, time: now } : null;
    this.past.update(past => [...past, previous].slice(-this.limit));
    this.future.set([]);
  }

  undo(current: T): T | null {
    const past = this.past();
    if (past.length === 0) {
      return null;
    }
    this.lastGroup = null;
    this.past.set(past.slice(0, -1));
    this.future.update(future => [current, ...future]);
    return past[past.length - 1];
  }

  redo(current: T): T | null {
    const [next, ...rest] = this.future();
    if (next === undefined) {
      return null;
    }
    this.lastGroup = null;
    this.future.set(rest);
    this.past.update(past => [...past, current]);
    return next;
  }

  clear() {
    this.past.set([]);
    this.future.set([]);
    this.lastGroup = null;
  }
}
