import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { Icon } from '../icon';

export type LabelType =
  | 'default'
  | 'primary'
  | 'accent'
  | 'warn'
  | 'success'
  | 'error';

@Component({
  selector: 'eamx-label',
  imports: [Icon],
  template: `
    <span [class]="classes()" [style]="styles()">
      @if (prependIcon()) {
        <eamx-icon size="s">{{ prependIcon() }}</eamx-icon>
      }
      {{ label() }}
      @if (appendIcon()) {
        <eamx-icon size="s">{{ appendIcon() }}</eamx-icon>
      }
    </span>
  `,
  styleUrls: ['./label.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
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

  protected readonly classes = computed(() => ({
    'eamx-label': true,
    'd-inline-block': !this.hasIcon(),
    'd-inline-flex': this.hasIcon(),
    'align-items-center': this.hasIcon(),
    'gap-1': this.hasIcon(),
    'py-1': true,
    'px-2': true,
    'border-1': true,
    'rounded-5': true,
    'text-small-strong': true,
    [this.type()]: !this.color(),
  }));

  protected readonly styles = computed(() =>
    this.color()
      ? `background-color: color-mix(in srgb, ${this.color()} 5%, white); border-color: color-mix(in srgb, ${this.color()} 30%, white); color: ${this.color()};`
      : ''
  );
}
