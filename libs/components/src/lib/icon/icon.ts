import {
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

export type IconSize = 'xs' | 's' | 'm' | 'l' | 'xl';

@Component({
  selector: 'eamx-icon',
  template: ` <ng-content /> `,
  styles: [
    `
      .eamx-material-icons {
        font-family: 'Material Symbols Outlined';
        font-weight: normal;
        font-style: normal;
        font-size: 24px; /* Default size, can be overridden */
        line-height: 1;
        letter-spacing: normal;
        text-transform: none;
        display: inline-block;
        white-space: nowrap;
        word-wrap: normal;
        direction: ltr;
        -webkit-font-feature-settings: 'liga';
        -webkit-font-smoothing: antialiased;
      }

      .eamx-icon {
        user-select: none;
        background-repeat: no-repeat;
        display: inline-block;
        fill: currentColor;
        height: 24px;
        width: 24px;
        overflow: hidden;
      }

      .eamx-size-xs {
        font-size: 12px;
        height: 12px;
        width: 12px;
      }

      .eamx-size-s {
        font-size: 16px;
        height: 16px;
        width: 16px;
      }

      .eamx-size-m {
        font-size: 24px;
        height: 24px;
        width: 24px;
      }

      .eamx-size-l {
        font-size: 32px;
        height: 32px;
        width: 32px;
      }

      .eamx-size-xl {
        font-size: 48px;
        height: 48px;
        width: 48px;
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'classes()',
    '[style]': 'styles()',
  },
})
export class Icon {
  readonly size = input<IconSize>('m');
  readonly color = input<string | undefined>();

  protected readonly classes = () => ({
    'eamx-material-icons': true,
    'eamx-icon': true,
    [`eamx-size-${this.size()}`]: !!this.size(),
  });

  protected readonly styles = () => ({
    color: this.color(),
  });
}
