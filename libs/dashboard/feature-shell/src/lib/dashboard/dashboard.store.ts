import { computed, signal } from '@angular/core';
import { GridStackOptions } from 'gridstack';

export class DashboardStore {
  readonly editMode = signal<boolean>(false);

  readonly gridOptions = computed<GridStackOptions>(() => ({
    margin: 5,
    minRow: 1,
    cellHeight: 70,
    columnOpts: { breakpoints: [{ w: 768, c: 1 }] },
    staticGrid: !this.editMode(),
  }));
}
