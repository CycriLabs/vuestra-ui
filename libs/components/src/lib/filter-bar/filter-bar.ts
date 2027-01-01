import { Component, computed, input } from '@angular/core';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { Button } from '../button';
import { DateRange } from '../date-picker/date-utils';
import { FilterChipDate } from '../filter-chip/filter-chip-date';
import { FilterChipMenu, FilterOption } from '../filter-chip/filter-chip-menu';
import {
  FilterChipSearch,
  RemoteSearch,
} from '../filter-chip/filter-chip-search';
import { Icon } from '../icon';
import { Filter, FilterDefinitions, FilterValues } from './filter-definitions';
import { FilterSearch } from './filter-search';
import { FilterState } from './filter-state';

/** A shown filter with its value, in the shape its control takes. */
type FilterItem =
  | {
      kind: 'search';
      key: string;
      label: string;
      placeholder: string;
      debounce: number;
      value: string;
    }
  | {
      kind: 'select' | 'multiSelect';
      key: string;
      label: string;
      options: readonly FilterOption<string>[];
      selected: readonly string[];
      searchable: boolean;
      remote?: RemoteSearch<string>;
    }
  | {
      kind: 'date';
      key: string;
      label: string;
      date: Date | null;
      clearable: boolean;
    }
  | {
      kind: 'dateRange';
      key: string;
      label: string;
      range: DateRange | null;
      clearable: boolean;
    };

function toItem(
  key: string,
  filter: Filter,
  value: unknown
): FilterItem | null {
  const { label } = filter;
  switch (filter.kind) {
    case 'search':
      return {
        kind: 'search',
        key,
        label,
        placeholder: filter.placeholder ?? label,
        debounce: filter.debounce,
        value: value as string,
      };
    case 'select':
      return {
        kind: 'select',
        key,
        label,
        options: filter.options(),
        selected: value ? [value as string] : [],
        searchable: !!filter.searchable || !!filter.remote,
        remote: filter.remote,
      };
    case 'multiSelect':
      return {
        kind: 'multiSelect',
        key,
        label,
        options: filter.options(),
        selected: value as readonly string[],
        searchable: !!filter.searchable || !!filter.remote,
        remote: filter.remote,
      };
    // a default value has no query parameter and can't be cleared
    case 'date':
      return {
        kind: 'date',
        key,
        label,
        date: value as Date | null,
        clearable: filter.stringify(value as Date | null) !== null,
      };
    case 'dateRange':
      return {
        kind: 'dateRange',
        key,
        label,
        range: value as DateRange | null,
        clearable: filter.stringify(value as DateRange | null) !== null,
      };
    case 'value':
      return null;
  }
}

/**
 * The filters of a {@link FilterState} as a row of chips, with a search field
 * for search filters and an action to clear all filters. Every change applies
 * at once. Content is placed after the chips, e.g. a tag of a filter without
 * a control.
 *
 * @example
 * <vx-filter-bar [state]="store.filters" />
 */
@Component({
  selector: 'vx-filter-bar',
  imports: [
    Button,
    FilterChipDate,
    FilterChipMenu,
    FilterChipSearch,
    FilterSearch,
    Icon,
    TranslocoPipe,
  ],
  template: `
    @for (item of items(); track item.key) {
      @switch (item.kind) {
        @case ('search') {
          <vx-filter-search
            [debounce]="item.debounce"
            [label]="item.label | transloco"
            [placeholder]="item.placeholder | transloco"
            [value]="item.value"
            (valueChange)="set(item.key, $event)"
          />
        }
        @case ('date') {
          <vx-filter-chip-date
            [clearable]="item.clearable"
            [date]="item.date"
            [label]="item.label | transloco"
            (dateChange)="set(item.key, $event)"
          />
        }
        @case ('dateRange') {
          <vx-filter-chip-date
            selectionMode="range"
            [clearable]="item.clearable"
            [label]="item.label | transloco"
            [range]="item.range"
            (rangeChange)="set(item.key, $event)"
          />
        }
        @default {
          @if (searchable(item)) {
            <vx-filter-chip-search
              [label]="item.label | transloco"
              [multiple]="item.kind === 'multiSelect'"
              [options]="options(item)"
              [remote]="remote(item)"
              [selected]="selected(item)"
              (selectedChange)="onSelected(item, $event)"
            />
          } @else {
            <vx-filter-chip-menu
              [label]="item.label | transloco"
              [multiple]="item.kind === 'multiSelect'"
              [options]="options(item)"
              [selected]="selected(item)"
              (selectedChange)="onSelected(item, $event)"
            />
          }
        }
      }
    }
    <ng-content />
    @if (state().active()) {
      <button size="sm" variant="link" vx-button (click)="state().reset()">
        <vx-icon size="s">filter_list_off</vx-icon>
        {{ 'filterBar.clear' | transloco }}
      </button>
    }
  `,
  host: {
    class: 'vx-filter-bar flex flex-wrap items-center gap-2',
    role: 'search',
    '[attr.aria-label]': 'label() || null',
  },
})
export class FilterBar {
  readonly state = input.required<FilterState>();
  /** Accessible name of the filters, e.g. "Filter issues". */
  readonly label = input<string>();

  protected readonly items = computed(() => {
    const { definitions, value } = this.state();
    const values = value() as Record<string, unknown>;
    return Object.entries(definitions).flatMap(([key, filter]) => {
      const item = filter.hidden?.() ? null : toItem(key, filter, values[key]);
      return item ? [item] : [];
    });
  });

  protected set(key: string, value: unknown) {
    this.state().set({ [key]: value } as Partial<
      FilterValues<FilterDefinitions>
    >);
  }

  protected options(item: FilterItem): readonly FilterOption<string>[] {
    return 'options' in item ? item.options : [];
  }

  protected remote(item: FilterItem): RemoteSearch<string> | undefined {
    return 'remote' in item ? item.remote : undefined;
  }

  protected searchable(item: FilterItem): boolean {
    return 'searchable' in item && item.searchable;
  }

  protected selected(item: FilterItem): readonly string[] {
    return 'selected' in item ? item.selected : [];
  }

  protected onSelected(item: FilterItem, selected: readonly string[]) {
    this.set(
      item.key,
      item.kind === 'select' ? (selected[0] ?? null) : selected
    );
  }
}
