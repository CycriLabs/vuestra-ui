import { NgClass, NgOptimizedImage, NgStyle } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { Icon } from '../icon';

export type AvatarShape = 'square' | 'circle';
export type AvatarSize = 's' | 'm' | 'l' | 'xl';

@Component({
  selector: 'vx-avatar',
  imports: [NgClass, NgStyle, NgOptimizedImage, Icon],
  template: `
    <div [ngClass]="containerClasses()" [ngStyle]="style()" [style]="styles()">
      @if (imageUrl(); as imageUrl) {
        @if (imageUrl.startsWith('blob:')) {
          <img
            [alt]="ariaLabel() ?? ''"
            [src]="imageUrl"
            (error)="failedImage.set(imageUrl)"
          />
        } @else {
          <img
            disableOptimizedSrcset
            fill
            [alt]="ariaLabel() ?? ''"
            [ngSrc]="imageUrl"
            (error)="failedImage.set(imageUrl)"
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
        background-color: var(--avatar-background);
        border-radius: var(--avatar-radius);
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
    '[class.align-middle]': '!!this.imageUrl()',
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

  /** Image that failed to load; the icon or label is shown instead. */
  protected readonly failedImage = signal<string | undefined>(undefined);
  protected readonly imageUrl = computed(() => {
    const image = this.image();
    return image && image !== this.failedImage() ? image : undefined;
  });
  protected readonly displayLabel = computed(() =>
    this.shortLabel() && this.label()
      ? this.label()?.charAt(0).toLocaleUpperCase()
      : this.label()
  );
  protected readonly containerClasses = computed(() => ({
    avatar: true,
    'avatar-image': !!this.imageUrl(),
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
