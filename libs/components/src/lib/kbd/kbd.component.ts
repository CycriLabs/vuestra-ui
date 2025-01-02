import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  imports: [NgClass],
  selector: 'eamx-kbd',
  template: '<kbd [ngClass]="size()"><ng-content></ng-content></kbd>',
  styles: [
    `
      kbd {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 0.5rem;
        background-color: #eee;
        border: 1px solid #b4b4b4;
        box-shadow:
          0 1px 1px rgba(0, 0, 0, 0.2),
          0 2px 0 0 rgba(255, 255, 255, 0.7) inset;
        color: #333;

        &.xs {
          padding-left: 0.25rem;
          padding-right: 0.25rem;
          font-size: 0.75rem;
          line-height: 1rem;
          min-height: 1.2em;
          min-width: 1.2em;
        }

        &.sm {
          padding-left: 0.25rem;
          padding-right: 0.25rem;
          font-size: 0.875rem;
          line-height: 1.25rem;
          min-height: 1.6em;
          min-width: 1.6em;
        }

        &.md {
          padding-left: 0.5rem;
          padding-right: 0.5rem;
          font-size: 1rem;
          line-height: 1.5rem;
          min-height: 2.2em;
          min-width: 2.2em;
        }

        &.lg {
          padding-left: 1rem;
          padding-right: 1rem;
          font-size: 1.125rem;
          line-height: 1.75rem;
          min-height: 2.5em;
          min-width: 2.5em;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KbdComponent {
  size = input<'xs' | 'sm' | 'md' | 'lg'>('md');
}
