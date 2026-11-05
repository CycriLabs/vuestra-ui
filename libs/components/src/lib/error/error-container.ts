import {
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { ApplicationError } from '@vuestra/core/common';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import { Button } from '../button';
import { Icon } from '../icon';

@Component({
  selector: 'vx-error-container',
  imports: [TranslocoDatePipe, Button, Icon],
  template: `
    @if (errors().length) {
      <div class="flex items-center gap-3">
        <button
          aria-label="Previous error"
          data-testid="previous-error-button"
          vx-button
          [disabled]="index() === 0"
          (click)="previous()"
        >
          <vx-icon>navigate_before</vx-icon>
        </button>

        <span data-testid="error-count-display">
          Showing {{ index() + 1 }} of {{ errors().length }}
        </span>

        <button
          aria-label="Next error"
          data-testid="next-error-button"
          vx-button
          [disabled]="index() === errors().length - 1"
          (click)="next()"
        >
          <vx-icon>navigate_next</vx-icon>
        </button>

        <span>
          Occurred on
          {{
            error().timestamp
              | translocoDate: { dateStyle: 'medium', timeStyle: 'medium' }
          }}
        </span>
      </div>

      <p class="vx-text-bold">{{ error().message }}</p>

      <!-- prettier-ignore -->
      <pre class="bg-black text-white text-surface-200 p-4 rounded-md overflow-x-auto text-sm">{{ error().error.stack }}</pre>

      <button class="self-start" vx-button (click)="onClearAll()">
        Clear All
      </button>
    } @else {
      <p data-testid="errors-empty">There were no errors recently.</p>
    }
  `,
  host: {
    class: 'flex flex-col gap-3',
    ['data-testid']: 'error-details',
  },
})
export class ErrorContainer {
  readonly errors = input<ApplicationError[]>([]);

  readonly clearAll = output<void>();

  protected readonly index = linkedSignal({
    source: this.errors,
    computation: () => 0,
  });
  protected readonly error = computed(() => this.errors()[this.index()]);

  previous() {
    this.index.set(Math.max(0, this.index() - 1));
  }

  next() {
    this.index.set(Math.min(this.errors().length - 1, this.index() + 1));
  }

  onClearAll() {
    this.clearAll.emit();
  }
}
