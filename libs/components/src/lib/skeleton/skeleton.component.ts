import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  booleanAttribute,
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
  standalone: true,
  imports: [NgClass],
  selector: 'eamx-skeleton',
  template: `<div [ngClass]="classes" [style]="style"></div>`,
  styleUrls: [`./skeleton.component.scss`],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonComponent implements OnChanges {
  @Input() type: SkeletonTypes = 'rect';
  @Input() animation: SkeletonAnimations = 'wave';
  @Input({ transform: booleanAttribute }) square = false;
  @Input({ transform: booleanAttribute }) bordered = false;
  @Input() size?: string;
  @Input() width?: string;
  @Input() height?: string;
  @Input() className?: string;

  style = {};
  classes = {
    ['eamx-skeleton']: true,
    [`eamx-skeleton--type-${this.type}`]: true,
    [`eamx-skeleton--anim`]: this.animation !== 'none',
    [`eamx-skeleton--anim-${this.animation}`]: this.animation !== 'none',
    ['eamx-skeleton--square']: this.square === true,
    ['eamx-skeleton--bordered']: this.bordered === true,
    [`${this.className}`]: !!this.className,
  };

  ngOnChanges({
    width,
    height,
    size,
    type,
    animation,
    square,
    bordered,
    className,
  }: SimpleChanges): void {
    if (size || width || height) {
      this.updateStyle();
    }

    if (type || animation || square || bordered || className) {
      this.updateClasses();
    }
  }

  updateStyle() {
    const calculatedSize =
      this.size !== void 0 ? [this.size, this.size] : [this.width, this.height];
    this.style = {
      width: calculatedSize[0],
      height: calculatedSize[1],
    };
  }

  updateClasses() {
    this.classes = {
      ['eamx-skeleton']: true,
      [`eamx-skeleton--type-${this.type}`]: true,
      [`eamx-skeleton--anim`]: this.animation !== 'none',
      [`eamx-skeleton--anim-${this.animation}`]: this.animation !== 'none',
      ['eamx-skeleton--square']: this.square === true,
      ['eamx-skeleton--bordered']: this.bordered === true,
      [`${this.className}`]: !!this.className,
    };
  }
}
