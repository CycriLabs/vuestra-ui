import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { cva } from '../core';
import { Icon } from '../icon';

export const badgeVariants = cva(
  'px-2 py-1 text-xs font-semibold whitespace-nowrap',
  {
    variants: {
      type: {
        default: 'bg-background text-foreground',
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
        none: 'text-inherit',
      },
      icon: {
        true: 'inline-flex items-center gap-1',
        false: '',
      },
      pill: {
        true: 'rounded-full',
        false: 'rounded-sm',
      },
      outline: {
        true: 'border',
        false: '',
      },
    },
    defaultVariants: {
      type: 'default',
      icon: false,
    },
  }
);

export type BadgeType =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

@Component({
  selector: 'eamx-badge',
  imports: [Icon],
  template: `
    @if (prependIcon()) {
      <eamx-icon size="s">{{ prependIcon() }}</eamx-icon>
    }
    {{ label() }}
    @if (appendIcon()) {
      <eamx-icon size="s">{{ appendIcon() }}</eamx-icon>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'computedClass()',
    '[style]': 'styles()',
  },
})
export class Badge {
  /**
   * The label text to display within the badge component.
   */
  readonly label = input();
  /**
   * The type of the badge, which determines its styling. This will be applied
   * if no color is provided.
   * Default is 'default'.
   */
  readonly type = input<BadgeType>('default');
  /**
   * Whether to display the badge as a pill
   */
  readonly pill = input(false, { transform: booleanAttribute });
  /**
   * Whether to display the badge with an outline style
   * @default false
   */
  readonly outline = input(false, { transform: booleanAttribute });

  /**
   * The color of the badge. If provided, it will override the type styling.
   * The color should be a valid CSS color string (e.g., hex, rgb, named colors).
   */
  readonly color = input<string>();
  /**
   * The icon to prepend to the badge.
   */
  readonly prependIcon = input<string>();
  /**
   * The icon to append to the badge.
   */
  readonly appendIcon = input<string>();

  private readonly hasIcon = computed(
    () => !!this.prependIcon() || !!this.appendIcon()
  );
  protected readonly computedClass = computed(() =>
    badgeVariants({
      type: this.type(),
      icon: this.hasIcon(),
      pill: this.pill(),
      outline: this.outline(),
    })
  );
  protected readonly styles = computed(() =>
    this.color()
      ? `background-color: color-mix(in srgb, ${this.color()} 5%, white); border-color: color-mix(in srgb, ${this.color()} 30%, white); color: ${this.color()};`
      : ''
  );
}
