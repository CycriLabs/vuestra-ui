import {
  booleanAttribute,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { Icon } from '../icon';
import { MenuImports } from '../menu';
import { FilterChip } from './filter-chip';

/** An option of a {@link FilterChipMenu}, with a translated label. */
export interface FilterOption<T> {
  value: T;
  label: string;
  /** Heading the option is listed under, e.g. the workflow of a state. */
  group?: string;
}

/**
 * The selected option, or the first one and how many more, e.g. `Bug +2`;
 * empty without selection.
 */
export function filterSummary<T>(
  options: readonly FilterOption<T>[],
  selected: readonly T[]
): string {
  if (selected.length === 0) {
    return '';
  }
  const first =
    options.find(option => option.value === selected[0])?.label ??
    String(selected[0]);
  return selected.length === 1 ? first : `${first} +${selected.length - 1}`;
}

/** Value of the item that clears the filter. */
const CLEAR = { clear: true } as const;

/**
 * A filter chip that opens a menu to pick any number of options, optionally
 * grouped, or a single one with `[multiple]="false"`. Shows the selected
 * option, or the first one and how many more, in the chip.
 *
 * @example
 * <vx-filter-chip-menu label="Type" [options]="types" [(selected)]="selectedTypes" />
 */
@Component({
  selector: 'vx-filter-chip-menu',
  imports: [FilterChip, Icon, MenuImports, TranslocoPipe],
  template: `
    <button
      vx-filter-chip
      [active]="selected().length > 0"
      [vxMenuTrigger]="menu"
    >
      {{ label() }}
      @if (summary(); as summary) {
        <span class="font-medium">{{ summary }}</span>
      }
    </button>
    <vx-menu
      #menu="ngMenu"
      class="max-h-80 min-w-48 overflow-y-auto"
      (itemSelected)="onSelected($event)"
    >
      @for (group of groups(); track group.name) {
        @if (group.name) {
          <vx-menu-label>{{ group.name }}</vx-menu-label>
        }
        @for (option of group.options; track option.value) {
          <div
            vxMenuItem
            [attr.aria-checked]="isSelected(option.value)"
            [role]="multiple() ? 'menuitemcheckbox' : 'menuitemradio'"
            [value]="option.value"
          >
            <span class="grow truncate">{{ option.label }}</span>
            <vx-icon
              aria-hidden="true"
              size="s"
              [class.invisible]="!isSelected(option.value)"
            >
              check
            </vx-icon>
          </div>
        }
      } @empty {
        <vx-menu-label>{{ 'filterChip.noOptions' | transloco }}</vx-menu-label>
      }
      @if (selected().length > 0) {
        <vx-menu-separator />
        <div vxMenuItem [value]="clear">
          {{ 'filterChip.clear' | transloco }}
        </div>
      }
    </vx-menu>
  `,
  host: { class: 'inline-flex' },
})
export class FilterChipMenu<T> {
  /** Name of the filter, e.g. "Type". */
  readonly label = input.required<string>();
  readonly options = input<readonly FilterOption<T>[]>([]);
  readonly selected = model<readonly T[]>([]);
  /** Any number of options; otherwise picking one replaces the selected. */
  readonly multiple = input(true, { transform: booleanAttribute });

  protected readonly clear = CLEAR;

  protected readonly groups = computed(() => {
    const groups = new Map<string, FilterOption<T>[]>();
    for (const option of this.options()) {
      const name = option.group ?? '';
      groups.set(name, [...(groups.get(name) ?? []), option]);
    }
    return [...groups].map(([name, options]) => ({ name, options }));
  });

  protected readonly summary = computed(() =>
    filterSummary(this.options(), this.selected())
  );

  protected isSelected(value: T): boolean {
    return this.selected().includes(value);
  }

  protected onSelected(value: unknown) {
    if (value === CLEAR) {
      this.selected.set([]);
      return;
    }
    const option = value as T;
    this.selected.update(selected =>
      selected.includes(option)
        ? selected.filter(item => item !== option)
        : this.multiple()
          ? [...selected, option]
          : [option]
    );
  }
}
