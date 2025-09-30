import { NgClass, NgStyle } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { Icon } from '../icon';

export type AvatarShape = 'square' | 'circle';
export type AvatarSize = 's' | 'm' | 'l' | 'xl';

@Component({
  selector: 'eamx-avatar',
  imports: [NgClass, NgStyle, Icon],
  template: `
    <div [ngClass]="containerClasses()" [ngStyle]="style()" [style]="styles()">
      @if (label()) {
        <span class="avatar-text">
          {{ displayLabel() }}
        </span>
      } @else if (icon()) {
        <eamx-icon>{{ icon() }}</eamx-icon>
      } @else if (image()) {
        <img [attr.alt]="ariaLabel()" [src]="image()" />
      }
    </div>
  `,
  styleUrls: ['avatar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-inline-block eamx-avatar' },
})
export class AvatarComponent {
  readonly label = input<string | undefined>();
  readonly shortLabel = input(false, { transform: booleanAttribute });
  readonly icon = input<string | undefined>();
  readonly image = input<string | undefined>();
  readonly size = input<'s' | 'm' | 'l' | 'xl'>('m');
  readonly shape = input<'square' | 'circle'>('square');
  readonly color = input<string | undefined>();
  readonly style = input<{ [klass: string]: unknown } | null | undefined>();
  readonly ariaLabel = input<string | undefined>();

  protected readonly displayLabel = computed(() =>
    this.shortLabel() && this.label()
      ? this.label()?.charAt(0).toLocaleUpperCase()
      : this.label()
  );
  protected readonly containerClasses = computed(() => ({
    avatar: true,
    'avatar-image': this.image() != null,
    'avatar-circle': this.shape() === 'circle',
    'avatar-s': this.size() === 's',
    'avatar-l': this.size() === 'l',
    'avatar-xl': this.size() === 'xl',
  }));
  protected readonly styles = computed(() =>
    this.color()
      ? `background-color: color-mix(in srgb, ${this.color()} 5%, white); border-color: color-mix(in srgb, ${this.color()} 30%, white); color: ${this.color()};`
      : ''
  );
}
