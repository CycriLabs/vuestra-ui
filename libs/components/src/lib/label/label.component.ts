import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

export type LabelType =
  | 'default'
  | 'primary'
  | 'accent'
  | 'warn'
  | 'success'
  | 'error';

@Component({
  imports: [NgClass],
  selector: 'eamx-label',
  template: `<div>
    <span [ngClass]="classes()" [style]="styles()">
      {{ label() }}
    </span>
  </div> `,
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

  protected readonly classes = computed(() => ({
    'd-inline-block py-1 px-2 border-1 rounded-5 text-small-strong': true,
    ['eamx-label ' + this.type()]: !this.color(),
  }));
  protected readonly styles = computed(() =>
    this.color()
      ? `background-color: color-mix(in srgb, ${this.color()} 5%, white); border-color: color-mix(in srgb, ${this.color()} 30%, white); color: ${this.color()};`
      : ''
  );
}
