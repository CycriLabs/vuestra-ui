import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  Directive,
  input,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'eamx-stats',
  template: `<ng-content />`,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      .eamx-stats {
        --border: 1px;
        --radius-box: 0.5rem;
        --color-base-content: oklch(21% 0.006 285.885);
        border: 1px solid
          color-mix(in oklab, currentColor 10%, rgba(0, 0, 0, 0));
        border-radius: var(--radius-box);
        grid-auto-flow: column;
        display: inline-grid;
        position: relative;
        overflow-x: auto;

        .eamx-stat {
          border: 0;
        }

        &.stats--horizontal {
          grid-auto-flow: column;
          overflow-x: auto;

          .eamx-stat:not(:last-child) {
            border-inline-end: var(--border) dashed
              color-mix(in oklab, currentColor 10%, #0000);
            border-block-end: none;
          }
        }

        &.stats--vertical {
          grid-auto-flow: row;
          overflow-y: auto;

          .eamx-stat:not(:last-child) {
            border-inline-end: none;
            border-block-end: var(--border) dashed
              color-mix(in oklab, currentColor 10%, #0000);
          }
        }
      }
    `,
  ],
  host: {
    class: 'eamx-stats',
    '[class.stats--horizontal]': 'direction() === "horizontal"',
    '[class.stats--vertical]': 'direction() === "vertical"',
  },
})
export class Stats {
  readonly direction = input<'horizontal' | 'vertical'>('horizontal');
}

@Directive({ selector: 'stat-actions, [stat-actions], [statActions]' })
export class StatActions {}

@Component({
  selector: 'eamx-stat',
  imports: [NgTemplateOutlet],
  template: `
    <div class="stat-title">{{ title() }}</div>
    <div class="stat-value">{{ value() }}</div>
    @if (description()) {
      <div class="stat-description">{{ description() }}</div>
    }
    @if (actions()) {
      <div class="stat-actions">
        <ng-template [ngTemplateOutlet]="actions()" />
      </div>
    }
  `,
  styles: [
    `
      .eamx-stat {
        --border: 1px;
        --radius-box: 0.5rem;
        --color-base-content: oklch(21% 0.006 285.885);
        grid-template-columns: repeat(1, 1fr);
        column-gap: 1rem;
        width: 100%;
        padding-block: 1rem;
        padding-inline: 1.5rem;
        display: inline-grid;
        border-radius: var(--radius-box);
        border: 1px solid
          color-mix(in oklab, currentColor 10%, rgba(0, 0, 0, 0));

        .stat-title {
          white-space: nowrap;
          color: color-mix(in srgb, var(--color-base-content) 60%, transparent);
          grid-column-start: 1;
          font-size: 0.75rem;
        }

        .stat-value {
          white-space: nowrap;
          grid-column-start: 1;
          font-size: 2rem;
          font-weight: 800;
        }

        .stat-description {
          white-space: nowrap;
          color: color-mix(in srgb, var(--color-base-content) 60%, transparent);
          grid-column-start: 1;
          font-size: 0.75rem;
        }

        .stat-actions {
          white-space: nowrap;
          grid-column-start: 1;
        }
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'eamx-stat',
  },
})
export class Stat {
  readonly title = input.required<string>();
  readonly value = input.required<string | number | null>();
  readonly description = input<string>('');

  protected readonly actions = contentChild(StatActions, { read: TemplateRef });
}
