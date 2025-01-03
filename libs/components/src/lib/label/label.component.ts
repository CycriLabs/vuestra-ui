import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  imports: [NgClass],
  selector: 'eamx-label',
  templateUrl: './label.component.html',
  styleUrls: ['./label.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class LabelComponent {
  label = input('');
  type = input<'default' | 'primary' | 'accent' | 'warn'>('default');
  color = input<string | undefined>();

  classes = computed(() => ({
    'd-inline-block py-1 px-2 border-1 rounded-5 text-small-strong': true,
    ['eamx-label mat-' + this.type()]: !this.color(),
  }));
  styles = computed(() =>
    this.color()
      ? `background-color: color-mix(in srgb, ${this.color()} 5%, white); border-color: color-mix(in srgb, ${this.color()} 30%, white); color: ${this.color()};`
      : ''
  );
}
