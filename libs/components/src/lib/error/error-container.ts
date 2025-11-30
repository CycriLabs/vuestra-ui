import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { ApplicationError } from '@eam-js/core/common';
import { Button } from '../button';
import { Icon } from '../icon';

@Component({
  selector: 'eamx-error-container',
  imports: [DatePipe, Button, Icon],
  template: `
    @if (errors().length) {
      <div class="flex items-center">
        <button
          data-testid="previous-error-button"
          eamx-button
          [disabled]="index() === 0"
          (click)="previous()"
        >
          <eamx-icon>navigate_before</eamx-icon>
        </button>

        <span data-testid="error-count-display">
          Showing {{ index() + 1 }} of {{ errors().length }}
        </span>

        <button
          data-testid="next-error-button"
          eamx-button
          [disabled]="index() === errors().length - 1"
          (click)="next()"
        >
          <eamx-icon>navigate_next</eamx-icon>
        </button>

        <span>
          Occurred on
          {{ error().timestamp | date }}
        </span>
      </div>

      <div class="flex flex-col" data-testid="error-details">
        <p class="text-strong">{{ error().message }}</p>

        <pre class="overflow-auto">{{ error().error.stack }}</pre>

        <div>
          <button eamx-button (click)="onClearAll()">Clear All</button>
        </div>
      </div>
    } @else {
      <p data-testid="errors-empty">There were no errors recently.</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
