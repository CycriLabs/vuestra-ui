import { computed, signal } from '@angular/core';
import { GridStackOptions } from 'gridstack';

export class DashboardStore {
  editMode = signal<boolean>(false);

  gridOptions = computed<GridStackOptions>(() => ({
    margin: 5,
    minRow: 1,
    cellHeight: 70,
    columnOpts: { breakpoints: [{ w: 768, c: 1 }] },
    staticGrid: !this.editMode(),
  }));
}
