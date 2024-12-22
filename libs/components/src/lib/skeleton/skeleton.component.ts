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
  | 'eamx-btn'
  | 'eamx-badge'
  | 'eamx-chip'
  | 'eamx-toolbar'
  | 'eamx-checkbox'
  | 'eamx-radio'
  | 'eamx-toggle'
  | 'eamx-slider'
  | 'eamx-range'
  | 'eamx-input'
  | 'eamx-avatar';

export type SkeletonAnimations = 'wave' | 'none';

@Component({
  imports: [NgClass],
  selector: 'eamx-skeleton',
  template: `<div [ngClass]="classes()" [style]="style()"></div>`,
  styleUrls: [`./skeleton.component.scss`],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonComponent {
  type = input<SkeletonTypes>('rect');
  animation = input<SkeletonAnimations>('wave');
  square = input(false, { transform: booleanAttribute });
  bordered = input(false, { transform: booleanAttribute });
  size = input<string | undefined>();
  width = input<string | undefined>();
  height = input<string | undefined>();
  className = input<string | undefined>();

  style = computed(() => {
    const calculatedSize =
      this.size() !== undefined
        ? [this.size(), this.size()]
        : [this.width(), this.height()];
    return {
      width: calculatedSize[0],
      height: calculatedSize[1],
    };
  });

  classes = computed(() => {
    return {
      ['eamx-skeleton']: true,
      [`eamx-skeleton--type-${this.type()}`]: true,
      [`eamx-skeleton--anim`]: this.animation() !== 'none',
      [`eamx-skeleton--anim-${this.animation()}`]: this.animation() !== 'none',
      ['eamx-skeleton--square']: this.square() === true,
      ['eamx-skeleton--bordered']: this.bordered() === true,
      [`${this.className()}`]: !!this.className(),
    };
  });
}
