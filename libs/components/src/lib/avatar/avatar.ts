import { NgClass, NgOptimizedImage, NgStyle } from '@angular/common';
import { booleanAttribute, Component, computed, input } from '@angular/core';
import { Icon } from '../icon';

export type AvatarShape = 'square' | 'circle';
export type AvatarSize = 's' | 'm' | 'l' | 'xl';

@Component({
  selector: 'vx-avatar',
  imports: [NgClass, NgStyle, NgOptimizedImage, Icon],
  template: `
    <div [ngClass]="containerClasses()" [ngStyle]="style()" [style]="styles()">
      @if (image(); as imageUrl) {
        @if (imageUrl.startsWith('blob:')) {
          <img [alt]="ariaLabel() ?? ''" [src]="imageUrl" />
        } @else {
          <img
            disableOptimizedSrcset
            fill
            [alt]="ariaLabel() ?? ''"
            [ngSrc]="imageUrl"
          />
        }
      } @else if (icon()) {
        <vx-icon>{{ icon() }}</vx-icon>
      } @else if (label()) {
        <span class="block overflow-hidden whitespace-nowrap">
          {{ displayLabel() }}
        </span>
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
        position: relative;
        overflow: hidden;

        img {
          object-fit: contain;
        }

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
  host: {
    class: 'inline-block vx-avatar',
    '[class.align-middle]': '!!this.image()',
  },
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
    'avatar-image': !!this.image(),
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
