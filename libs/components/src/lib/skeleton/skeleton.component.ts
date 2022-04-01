import { coerceBooleanProperty } from '@angular/cdk/coercion';
import {
  ChangeDetectionStrategy,
  Component,
  Input,
  OnChanges,
  SimpleChanges,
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
  selector: 'eamx-skeleton',
  template: `<div [ngClass]="classes" [style]="style"></div>`,
  styleUrls: [`./skeleton.component.scss`],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonComponent implements OnChanges {
  @Input() type: SkeletonTypes = 'rect';
  @Input() animation: SkeletonAnimations = 'wave';
  @Input()
  get square(): boolean {
    return this._square;
  }
  set square(value: boolean) {
    this._square = coerceBooleanProperty(value);
  }
  private _square = false;

  @Input()
  get bordered(): boolean {
    return this._bordered;
  }
  set bordered(value: boolean) {
    this._bordered = coerceBooleanProperty(value);
  }
  private _bordered = false;

  @Input() size?: string;
  @Input() width?: string;
  @Input() height?: string;

  style = {};
  classes = {
    ['eamx-skeleton']: true,
    [`eamx-skeleton--type-${this.type}`]: true,
    [`eamx-skeleton--anim`]: this.animation !== 'none',
    [`eamx-skeleton--anim-${this.animation}`]: this.animation !== 'none',
    ['eamx-skeleton--square']: this.square === true,
    ['eamx-skeleton--bordered']: this.bordered === true,
  };

  ngOnChanges({
    width,
    height,
    size,
    type,
    animation,
    square,
    bordered,
  }: SimpleChanges): void {
    if (size || width || height) {
      const calculatedSize =
        this.size !== void 0
          ? [this.size, this.size]
          : [this.width, this.height];
      this.style = {
        width: calculatedSize[0],
        height: calculatedSize[1],
      };
    }

    if (type || animation || square || bordered) {
      this.classes = {
        ['eamx-skeleton']: true,
        [`eamx-skeleton--type-${this.type}`]: true,
        [`eamx-skeleton--anim`]: this.animation !== 'none',
        [`eamx-skeleton--anim-${this.animation}`]: this.animation !== 'none',
        ['eamx-skeleton--square']: this.square === true,
        ['eamx-skeleton--bordered']: this.bordered === true,
      };
    }
  }
}
