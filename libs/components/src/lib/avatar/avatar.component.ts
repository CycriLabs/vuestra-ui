import { NgClass, NgStyle } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';

export type AvatarShape = 'square' | 'circle';
export type AvatarSize = 's' | 'm' | 'l' | 'xl';

@Component({
  imports: [NgClass, NgStyle, MatIcon],
  selector: 'eamx-avatar',
  template: `
    <div [ngClass]="containerClasses()" [ngStyle]="style()" [style]="styles()">
      @if (label()) {
        <span class="avatar-text">
          {{ displayLabel() }}
        </span>
      } @else if (icon()) {
        <mat-icon>{{ icon() }}</mat-icon>
        <!-- <span [ngClass]="['avatar-icon', icon()]"></span> -->
      } @else if (image()) {
        <img [src]="image()" [attr.alt]="ariaLabel()" />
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
