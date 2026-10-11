import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';

export type SkeletonTypes =
  | 'text'
  | 'rect'
  | 'circle'
  | 'icon'
  | 'vx-btn'
  | 'vx-badge'
  | 'vx-chip'
  | 'vx-toolbar'
  | 'vx-checkbox'
  | 'vx-radio'
  | 'vx-toggle'
  | 'vx-slider'
  | 'vx-range'
  | 'vx-input'
  | 'vx-avatar';

export type SkeletonAnimations = 'wave' | 'none';

@Component({
  selector: 'vx-skeleton',
  imports: [NgClass],
  template: `<div [ngClass]="classes()" [style]="style()"></div>`,
  styleUrls: [`./skeleton.component.scss`],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonComponent {
  readonly type = input<SkeletonTypes>('rect');
  readonly animation = input<SkeletonAnimations>('wave');
  readonly square = input(false, { transform: booleanAttribute });
  readonly bordered = input(false, { transform: booleanAttribute });
  readonly size = input<string | undefined>();
  readonly width = input<string | undefined>();
  readonly height = input<string | undefined>();
  readonly className = input<string | undefined>();

  readonly style = computed(() => {
    const calculatedSize =
      this.size() !== undefined
        ? [this.size(), this.size()]
        : [this.width(), this.height()];
    return {
      width: calculatedSize[0],
      height: calculatedSize[1],
    };
  });

  readonly classes = computed(() => {
    return {
      ['vx-skeleton']: true,
      [`vx-skeleton--type-${this.type()}`]: true,
      [`vx-skeleton--anim`]: this.animation() !== 'none',
      [`vx-skeleton--anim-${this.animation()}`]: this.animation() !== 'none',
      ['vx-skeleton--square']: this.square() === true,
      ['vx-skeleton--bordered']: this.bordered() === true,
      [`${this.className()}`]: !!this.className(),
    };
  });
}
