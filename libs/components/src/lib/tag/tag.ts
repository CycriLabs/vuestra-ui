import {
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { cva } from '../core';
import { Icon } from '../icon';

const tagVariants = cva(
  'text-foreground inline-flex items-center gap-0.5 rounded-full py-0.5 text-xs whitespace-nowrap',
  {
    variants: {
      selected: {
        true: 'bg-primary-subtle font-medium',
        false: 'bg-muted',
      },
      interactive: {
        true: 'hover:bg-primary-subtle cursor-pointer',
        false: '',
      },
      removable: {
        true: 'pr-1 pl-2',
        false: 'px-2',
      },
    },
  }
);

/**
 * A small pill for a tag or keyword. Use it on an `a` or `button` to make it
 * clickable, e.g. to filter by the tag. Set `removable` on the element form
 * for a remove button; a button can't be nested in a link or button.
 *
 * @example
 * <a eamx-tag routerLink="/notes/tag/idea">#idea</a>
 * <eamx-tag removable (removed)="remove(tag)">#{{ tag }}</eamx-tag>
 */
@Component({
  selector: 'eamx-tag, a[eamx-tag], button[eamx-tag]',
  imports: [Icon],
  template: `
    <ng-content />
    @if (removable()) {
      <button
        class="hover:bg-background/60 flex rounded-full"
        type="button"
        [attr.aria-label]="removeLabel()"
        (click)="onRemove($event)"
      >
        <eamx-icon size="xs">close</eamx-icon>
      </button>
    }
  `,
  host: {
    '[class]': 'computedClass()',
  },
})
export class Tag {
  private readonly tagName =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName;

  /** Highlights the tag, e.g. while it's the active filter. */
  readonly selected = input(false, { transform: booleanAttribute });
  /** Shows a button that emits {@link removed}. */
  readonly removable = input(false, { transform: booleanAttribute });
  /** Accessible label of the remove button. */
  readonly removeLabel = input('Remove');

  readonly removed = output<void>();

  protected readonly computedClass = computed(() =>
    tagVariants({
      selected: this.selected(),
      interactive: this.tagName === 'A' || this.tagName === 'BUTTON',
      removable: this.removable(),
    })
  );

  protected onRemove(event: Event) {
    // don't follow a link or click a button the tag sits on
    event.preventDefault();
    event.stopPropagation();
    this.removed.emit();
  }
}
