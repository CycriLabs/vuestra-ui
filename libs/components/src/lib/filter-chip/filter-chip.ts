import { booleanAttribute, Component, computed, input } from '@angular/core';
import { cva } from '../core';
import { Icon } from '../icon';

const filterChipVariants = cva(
  'vx-filter-chip focus-visible:ring-ring/50 inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border px-3 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px]',
  {
    variants: {
      active: {
        true: 'bg-secondary text-secondary-foreground border-transparent hover:brightness-95 dark:hover:brightness-125',
        false:
          'text-muted-foreground hover:text-foreground hover:bg-muted border-dashed',
      },
    },
    defaultVariants: { active: false },
  }
);

/**
 * A pill that opens a filter, e.g. with `[vxMenuTrigger]`. Unset, it is a
 * dashed outline with a `+`; with a value it is filled. Put the filter name
 * and, when set, its value into the button.
 *
 * @example
 * <button vx-filter-chip [active]="types().length > 0" [vxMenuTrigger]="menu">
 *   Type
 * </button>
 */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[vx-filter-chip]',
  imports: [Icon],
  template: `
    @if (!active()) {
      <vx-icon aria-hidden="true" size="xs">add</vx-icon>
    }
    <ng-content />
    @if (active()) {
      <vx-icon aria-hidden="true" size="xs">expand_more</vx-icon>
    }
  `,
  host: {
    type: 'button',
    '[class]': 'computedClass()',
  },
})
export class FilterChip {
  /** Whether the filter has a value. */
  readonly active = input(false, { transform: booleanAttribute });

  protected readonly computedClass = computed(() =>
    filterChipVariants({ active: this.active() })
  );
}
