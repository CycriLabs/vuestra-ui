import { Component, inject } from '@angular/core';
import {
  SelectButton,
  SelectButtonOption,
} from '@vuestra/components/select-button';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { GroupSelection, UNGROUPED, WatchlistStore } from './watchlist.store';

/** Value of the option that shows all securities. */
const ALL_GROUPS = 'all';

/**
 * Selects the group of the watchlist to show: all securities, a group or the
 * ungrouped ones, each with its number of securities.
 */
@Component({
  selector: 'watchlist-group-filter',
  imports: [SelectButton, SelectButtonOption, TranslocoDirective],
  template: `
    <vx-select-button
      *transloco="let t; prefix: 'finances.sec-watchlist.groups'"
      size="sm"
      [attr.aria-label]="t('filter')"
      [value]="store.selectedGroup() ?? ALL_GROUPS"
      (valueChange)="onSelect($event)"
    >
      <vx-select-button-option [value]="ALL_GROUPS">
        {{ t('all') }}
        <span class="text-muted-foreground tabular-nums">
          {{ store.entries().length }}
        </span>
      </vx-select-button-option>
      @for (group of store.groups(); track group.id) {
        <vx-select-button-option [value]="group.id">
          {{ group.name }}
          <span class="text-muted-foreground tabular-nums">
            {{ group.entryCount }}
          </span>
        </vx-select-button-option>
      }
      <vx-select-button-option [value]="UNGROUPED">
        {{ t('ungrouped') }}
        <span class="text-muted-foreground tabular-nums">
          {{ store.ungroupedCount() }}
        </span>
      </vx-select-button-option>
    </vx-select-button>
  `,
  host: { class: 'block max-w-full overflow-x-auto' },
})
export class WatchlistGroupFilter {
  protected readonly store = inject(WatchlistStore);

  protected readonly ALL_GROUPS = ALL_GROUPS;
  protected readonly UNGROUPED = UNGROUPED;

  onSelect(value: GroupSelection | undefined) {
    if (value) {
      this.store.selectGroup(value === ALL_GROUPS ? null : value);
    }
  }
}
