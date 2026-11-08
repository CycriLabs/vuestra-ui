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
  'vx-tag inline-flex items-center gap-1 rounded-(--tag-radius) py-0.5 text-xs [font-weight:var(--tag-font-weight)] whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'text-foreground border-border',
        primary:
          'border-(--tag-primary-border) bg-(--tag-primary-background) text-(--tag-primary-foreground)',
        secondary:
          'border-(--tag-secondary-border) bg-(--tag-secondary-background) text-(--tag-secondary-foreground)',
        info: 'border-(--tag-info-border) bg-(--tag-info-background) text-(--tag-info-foreground)',
        success:
          'border-(--tag-success-border) bg-(--tag-success-background) text-(--tag-success-foreground)',
        warning:
          'border-(--tag-warning-border) bg-(--tag-warning-background) text-(--tag-warning-foreground)',
        error:
          'border-(--tag-error-border) bg-(--tag-error-background) text-(--tag-error-foreground)',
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
      // an outlined default tag is only a border, e.g. for a quiet status
      {
        variant: 'default',
        selected: false,
        outline: false,
        class: 'bg-muted',
      },
      {
        variant: 'default',
        selected: true,
        class: 'bg-(--tag-selected-background)',
      },
      {
        variant: 'default',
        interactive: true,
        class: 'hover:bg-(--tag-selected-background)',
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
        // a darker tint on a light page, a lighter one on a dark page
        class: 'hover:brightness-95 dark:hover:brightness-125',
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
 * <a vx-tag routerLink="/notes/tag/idea">#idea</a>
 * <vx-tag variant="success">Active</vx-tag>
 * <vx-tag removable (removed)="remove(tag)">#{{ tag }}</vx-tag>
 */
@Component({
  selector: 'vx-tag, a[vx-tag], button[vx-tag]',
  imports: [Icon],
  template: `
    @if (prependIcon()) {
      <vx-icon size="xs">{{ prependIcon() }}</vx-icon>
    }
    <ng-content />
    @if (appendIcon()) {
      <vx-icon size="xs">{{ appendIcon() }}</vx-icon>
    }
    @if (removable()) {
      <button
        class="hover:bg-background/60 flex rounded-full"
        type="button"
        [attr.aria-label]="removeLabel()"
        (click)="onRemove($event)"
      >
        <vx-icon size="xs">close</vx-icon>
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
