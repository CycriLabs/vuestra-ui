import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { cva } from '../core';
import { Icon } from '../icon';

export const labelVariants = cva(
  'font-semibold rounded-sm whitespace-nowrap py-1 px-2 text-xs',
  {
    variants: {
      type: {
        default: 'bg-background text-foreground',
        primary: 'bg-primary text-on-primary',
        secondary: 'bg-secondary text-on-secondary',
        success: 'bg-success-container text-on-success-container',
        warning: 'bg-warning-container text-on-warning-container',
        error: 'bg-error-container text-on-error-container',
        none: 'text-inherit',
      },
      icon: {
        true: 'inline-flex items-center gap-1',
        false: '',
      },
    },
    defaultVariants: {
      type: 'default',
      icon: false,
    },
  }
);

export type LabelType =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error';

@Component({
  selector: 'eamx-label',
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
export class LabelComponent {
  /**
   * The label text to display within the label component.
   */
  readonly label = input('');
  /**
   * The type of the label, which determines its styling. This will be applied
   * if no color is provided.
   * Default is 'default'.
   */
  readonly type = input<LabelType>('default');
  /**
   * The color of the label. If provided, it will override the type styling.
   * The color should be a valid CSS color string (e.g., hex, rgb, named colors).
   */
  readonly color = input<string | undefined>();
  /**
   * The icon to prepend to the label.
   */
  readonly prependIcon = input<string | undefined>();
  /**
   * The icon to append to the label.
   */
  readonly appendIcon = input<string | undefined>();

  private readonly hasIcon = computed(
    () => !!this.prependIcon() || !!this.appendIcon()
  );

  protected readonly computedClass = computed(() =>
    labelVariants({ type: this.type(), icon: this.hasIcon() })
  );

  protected readonly styles = computed(() =>
    this.color()
      ? `background-color: color-mix(in srgb, ${this.color()} 5%, white); border-color: color-mix(in srgb, ${this.color()} 30%, white); color: ${this.color()};`
      : ''
  );
}
