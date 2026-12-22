import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  contentChild,
  Directive,
  input,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import { SkeletonComponent } from '../skeleton';

@Component({
  selector: 'vx-stats',
  template: `<ng-content />`,
  encapsulation: ViewEncapsulation.None,
  styles: [
    `
      /* each stat is its own card, up to four per row */
      .vx-stats {
        display: grid;
        gap: 12px;
        grid-template-columns: repeat(
          auto-fit,
          minmax(max(11rem, calc((100% - 3 * 12px) / 4)), 1fr)
        );

        &.stats--vertical {
          grid-template-columns: minmax(0, 1fr);
        }
      }
    `,
  ],
  host: {
    class: 'vx-stats',
    '[class.stats--horizontal]': 'direction() === "horizontal"',
    '[class.stats--vertical]': 'direction() === "vertical"',
  },
})
export class Stats {
  readonly direction = input<'horizontal' | 'vertical'>('horizontal');
}

@Directive({ selector: '[vxStatActions]' })
export class StatActions {}

/**
 * A number with a title and an optional description. While `loading`,
 * placeholders of the same height take the place of value and description; a
 * `null` value is shown as a dash.
 */
@Component({
  selector: 'vx-stat',
  imports: [NgTemplateOutlet, SkeletonComponent],
  template: `
    <div class="stat-title">{{ title() }}</div>
    @if (loading()) {
      <div class="stat-value">
        <vx-skeleton height="1.5rem" width="3rem" />
      </div>
      <div class="stat-description">
        <vx-skeleton height="0.75rem" width="70%" />
      </div>
    } @else {
      <div class="stat-value">{{ value() ?? '—' }}</div>
      @if (description()) {
        <div class="stat-description">{{ description() }}</div>
      }
    }
    @if (actions()) {
      <div class="stat-actions">
        <ng-template [ngTemplateOutlet]="actions()" />
      </div>
    }
  `,
  styles: [
    `
      .vx-stat {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        padding: 14px 16px;
        border: 1px solid var(--stat-border);
        border-radius: var(--stat-radius);
        background: var(--stat-background);

        .stat-title {
          color: var(--muted-foreground);
          font-size: 11px;
          line-height: 16px;
          font-weight: 500;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .stat-value {
          min-height: 2rem;
          font-size: 1.5rem;
          line-height: 2rem;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .stat-description {
          min-height: 1rem;
          color: var(--muted-foreground);
          font-size: 0.75rem;
          line-height: 1rem;
        }

        .stat-actions {
          margin-top: 4px;
        }
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'vx-stat',
    '[attr.aria-busy]': 'loading() || null',
  },
})
export class Stat {
  readonly title = input.required<string>();
  readonly value = input.required<string | number | null>();
  readonly description = input<string>('');
  readonly loading = input(false, { transform: booleanAttribute });

  protected readonly actions = contentChild(StatActions, { read: TemplateRef });
}
