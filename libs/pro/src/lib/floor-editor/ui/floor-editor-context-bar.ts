import { Component, computed, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { Tooltip } from '@vuestra/components/tooltip';
import { DEFAULT_CUSTOM_PERCENT } from '../model/floor-plan.types';
import {
  gridPercentToSnap,
  snapToGridPercent,
} from '../model/floor-plan.utils';
import { FloorEditorStore } from '../state/floor-editor-store';
import { numberValue } from './number-value';

type SnapMode = 'grid' | 'off' | 'custom';

/**
 * The second toolbar row: a per-tool hint plus the tool's options
 * (straighten for walls, default length for openings) and the snap control.
 */
@Component({
  selector: 'vp-floor-editor-context-bar',
  imports: [Button, Icon, Input, Tooltip],
  templateUrl: './floor-editor-context-bar.html',
  styleUrl: './floor-editor-context-bar.css',
})
export class VpFloorEditorContextBar {
  protected readonly store = inject(FloorEditorStore);

  protected readonly hint = computed(() => {
    switch (this.store.tool()) {
      case 'pan':
        return 'Drag to move the view. Ctrl + wheel or pinch zooms.';
      case 'wall':
        return 'Press and drag to draw a wall. Endpoints snap to nearby corners.';
      case 'door':
        return 'Click near a wall to drop a door.';
      case 'window':
        return 'Click near a wall to drop a window.';
      default: {
        const n = this.store.selection().length;
        return n > 1
          ? `${n} selected`
          : 'Click to select, drag a box for multi-select.';
      }
    }
  });

  protected readonly snapMode = computed<SnapMode>(() => {
    const snap = this.store.plan().snap;
    if (snap == null) return 'grid';
    return snap === 0 ? 'off' : 'custom';
  });

  protected readonly snapPercent = computed(() => {
    const snap = this.store.plan().snap;
    if (snap == null || snap <= 0) return DEFAULT_CUSTOM_PERCENT;
    return snapToGridPercent(snap, this.store.grid());
  });

  protected setSnapMode(mode: SnapMode): void {
    const snap =
      mode === 'grid'
        ? undefined
        : mode === 'off'
          ? 0
          : gridPercentToSnap(DEFAULT_CUSTOM_PERCENT, this.store.grid());
    this.store.updatePlan({ snap });
  }

  protected setSnapPercent(ev: Event): void {
    const v = numberValue(ev);
    if (!Number.isFinite(v) || v <= 0) return;
    this.store.updatePlan(
      { snap: gridPercentToSnap(v, this.store.grid()) },
      true
    );
  }

  protected toggleStraighten(): void {
    this.store.freeWalls.update(free => !free);
  }

  protected setOpeningLength(ev: Event): void {
    const v = numberValue(ev);
    if (!Number.isFinite(v) || v < 4) return;
    this.store.defaultOpeningLength.set(v);
  }
}
