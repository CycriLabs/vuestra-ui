import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  contentChild,
  Directive,
  input,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'vx-stats',
  template: `<ng-content />`,
  encapsulation: ViewEncapsulation.None,
  styles: [
    `
      .vx-stats {
        border: 1px solid var(--border);
        border-radius: var(--radius-lg);
        grid-auto-flow: column;
        display: inline-grid;
        position: relative;
        overflow-x: auto;

        .vx-stat {
          border: 0;
        }

        &.stats--horizontal {
          grid-auto-flow: column;
          overflow-x: auto;

          .vx-stat:not(:last-child) {
            border-inline-end: 1px dashed var(--border);
            border-block-end: none;
          }
        }

        &.stats--vertical {
          grid-auto-flow: row;
          overflow-y: auto;

          .vx-stat:not(:last-child) {
            border-inline-end: none;
            border-block-end: 1px dashed var(--border);
          }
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

@Component({
  selector: 'vx-stat',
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
      .vx-stat {
        grid-template-columns: repeat(1, 1fr);
        column-gap: 1rem;
        width: 100%;
        padding-block: 1rem;
        padding-inline: 1.5rem;
        display: inline-grid;
        border-radius: var(--radius-lg);
        border: 1px solid var(--border);

        .stat-title {
          white-space: nowrap;
          color: var(--muted-foreground);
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
          color: var(--muted-foreground);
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
  host: {
    class: 'vx-stat',
  },
})
export class Stat {
  readonly title = input.required<string>();
  readonly value = input.required<string | number | null>();
  readonly description = input<string>('');

  protected readonly actions = contentChild(StatActions, { read: TemplateRef });
}
