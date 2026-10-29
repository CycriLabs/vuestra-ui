import { Component, input, ViewEncapsulation } from '@angular/core';

export type IconSize = 'xs' | 's' | 'm' | 'l' | 'xl';

/**
 * A Material Symbols icon, named by its ligature. Icons are decorative and
 * hidden from assistive technology; label the surrounding control instead, or
 * give an icon that conveys information on its own a `label`.
 *
 * @example
 * <button vxButton aria-label="Delete"><vx-icon>delete</vx-icon></button>
 * <vx-icon label="Bug">bug_report</vx-icon>
 */
@Component({
  selector: 'vx-icon',
  template: ` <ng-content /> `,
  styles: [
    `
      .vx-material-icons {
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

      .vx-icon {
        user-select: none;
        background-repeat: no-repeat;
        display: inline-block;
        fill: currentColor;
        height: 24px;
        width: 24px;
        overflow: hidden;
      }

      .vx-size-xs {
        font-size: 12px;
        height: 12px;
        width: 12px;
      }

      .vx-size-s {
        font-size: 16px;
        height: 16px;
        width: 16px;
      }

      .vx-size-m {
        font-size: 24px;
        height: 24px;
        width: 24px;
      }

      .vx-size-l {
        font-size: 32px;
        height: 32px;
        width: 32px;
      }

      .vx-size-xl {
        font-size: 48px;
        height: 48px;
        width: 48px;
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  host: {
    '[class]': 'classes()',
    '[style]': 'styles()',
    '[attr.aria-hidden]': 'label() ? null : true',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() || null',
  },
})
export class Icon {
  readonly size = input<IconSize>('m');
  readonly color = input<string | undefined>();
  /** Exposes the icon as an image with this name instead of hiding it. */
  readonly label = input<string | null>();

  protected readonly classes = () => ({
    'vx-material-icons': true,
    'vx-icon': true,
    [`vx-size-${this.size()}`]: !!this.size(),
  });

  protected readonly styles = () => ({
    color: this.color(),
  });
}
