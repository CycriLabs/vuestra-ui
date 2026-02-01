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
        <span class="block overflow-hidden whitespace-nowrap">
          {{ displayLabel() }}
        </span>
      } @else if (icon()) {
        <eamx-icon>{{ icon() }}</eamx-icon>
      } @else if (image()) {
        <img [attr.alt]="ariaLabel()" [src]="image()" />
      }
    </div>
  `,
  styles: [
    `
      .avatar {
        background-color: var(--mat-sys-inverse-on-surface);
        border-radius: 4px;
        align-items: center;
        display: inline-flex;
        justify-content: center;
        width: 28px;
        height: 28px;

        &.avatar-image {
          background-color: transparent;
        }

        &.avatar-circle {
          border-radius: 50%;
          overflow: hidden;
        }

        &.avatar-s {
          height: 20px;
          width: 20px;
        }

        &.avatar-l {
          height: 48px;
          width: 48px;
          font-size: 1.5rem;

          .avatar-icon {
            font-size: 1.5rem;
          }
        }

        &.avatar-xl {
          height: 200px;
          width: 200px;
          font-size: 2rem;
        }

        img {
          width: 100%;
          height: 100%;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-block eamx-avatar' },
})
export class Avatar {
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
