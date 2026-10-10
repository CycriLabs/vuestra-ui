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
  'inline-flex items-center gap-1 rounded-full py-0.5 text-xs font-medium whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'text-foreground border-border',
        primary:
          'bg-primary-container text-on-primary-container border-primary-subtle',
        secondary:
          'bg-secondary-container text-on-secondary-container border-secondary-subtle',
        info: 'bg-info-container text-on-info-container border-info-subtle',
        success:
          'bg-success-container text-on-success-container border-success-subtle',
        warning:
          'bg-warning-container text-on-warning-container border-warning-subtle',
        error: 'bg-error-container text-on-error-container border-error-subtle',
      },
      selected: {
        true: '',
        false: '',
      },
      interactive: {
        true: 'cursor-pointer',
        false: '',
      },
      outline: {
        true: 'border',
        false: '',
      },
      removable: {
        true: 'pr-1 pl-2',
        false: 'px-2',
      },
    },
    compoundVariants: [
      { variant: 'default', selected: false, class: 'bg-muted' },
      { variant: 'default', selected: true, class: 'bg-primary-subtle' },
      {
        variant: 'default',
        interactive: true,
        class: 'hover:bg-primary-subtle',
      },
      {
        variant: [
          'primary',
          'secondary',
          'info',
          'success',
          'warning',
          'error',
        ],
        selected: true,
        class: 'ring-1 ring-current',
      },
      {
        variant: [
          'primary',
          'secondary',
          'info',
          'success',
          'warning',
          'error',
        ],
        interactive: true,
        class: 'hover:brightness-95',
      },
    ],
    defaultVariants: {
      variant: 'default',
    },
  }
);

export type TagVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'info'
  | 'success'
  | 'warning'
  | 'error';

/**
 * A small pill for a label, e.g. a tag, category or status. Use it on an
 * `a` or `button` to make it clickable, e.g. to filter by the tag. Set
 * `removable` on the element form for a remove button; a button can't be
 * nested in a link or button.
 *
 * @example
 * <a eamx-tag routerLink="/notes/tag/idea">#idea</a>
 * <eamx-tag variant="success">Active</eamx-tag>
 * <eamx-tag removable (removed)="remove(tag)">#{{ tag }}</eamx-tag>
 */
@Component({
  selector: 'eamx-tag, a[eamx-tag], button[eamx-tag]',
  imports: [Icon],
  template: `
    @if (prependIcon()) {
      <eamx-icon size="xs">{{ prependIcon() }}</eamx-icon>
    }
    <ng-content />
    @if (appendIcon()) {
      <eamx-icon size="xs">{{ appendIcon() }}</eamx-icon>
    }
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
    '[style]': 'styles()',
  },
})
export class Tag {
  private readonly tagName =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName;

  /** Semantic color of the tag; ignored if {@link color} is set. */
  readonly variant = input<TagVariant>('default');
  /** Any CSS color, e.g. of a user-defined category. */
  readonly color = input<string | null>();
  /** Shows a border in the tag's color. */
  readonly outline = input(false, { transform: booleanAttribute });
  /** Highlights the tag, e.g. while it's the active filter. */
  readonly selected = input(false, { transform: booleanAttribute });
  readonly prependIcon = input<string | null>();
  readonly appendIcon = input<string | null>();
  /** Shows a button that emits {@link removed}. */
  readonly removable = input(false, { transform: booleanAttribute });
  /** Accessible label of the remove button. */
  readonly removeLabel = input('Remove');

  readonly removed = output<void>();

  protected readonly computedClass = computed(() =>
    tagVariants({
      variant: this.variant(),
      selected: this.selected(),
      interactive: this.tagName === 'A' || this.tagName === 'BUTTON',
      outline: this.outline(),
      removable: this.removable(),
    })
  );
  protected readonly styles = computed(() => {
    const color = this.color();
    return color
      ? `background-color: color-mix(in srgb, ${color} 12%, transparent); border-color: color-mix(in srgb, ${color} 40%, transparent); color: ${color};`
      : '';
  });

  protected onRemove(event: Event) {
    // don't follow a link or click a button the tag sits on
    event.preventDefault();
    event.stopPropagation();
    this.removed.emit();
  }
}
