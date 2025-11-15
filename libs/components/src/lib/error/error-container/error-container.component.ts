import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApplicationError } from '@eam-js/core/common';

@Component({
  selector: 'eamx-error-container',
  imports: [DatePipe, MatButtonModule, MatIconModule],
  template: `
    @if (errors().length) {
      <div class="d-flex align-items-center">
        <button mat-icon-button [disabled]="index() === 0" (click)="previous()">
          <mat-icon>navigate_before</mat-icon>
        </button>
        <span>Showing {{ index() + 1 }} of {{ errors().length }}.</span>
        <button
          mat-icon-button
          [disabled]="index() === errors().length - 1"
          (click)="next()"
        >
          <mat-icon>navigate_next</mat-icon>
        </button>
        <span>
          Occurred on
          {{ error().timestamp | date }}.
        </span>
      </div>

      <p>{{ error().message }}</p>
      <pre class="overflow-auto">{{ error().error.stack }}</pre>

      <div class="error-actions">
        <button mat-raised-button (click)="onClearAll()">Clear All</button>
      </div>
    } @else {
      <p>There were no errors recently.</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-block mb-2' },
})
export class ErrorContainerComponent {
  readonly errors = input<ApplicationError[]>([]);

  readonly clearAll = output<void>();

  readonly index = linkedSignal({
    source: this.errors,
    computation: () => 0,
  });
  readonly error = computed(() => this.errors()[this.index()]);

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
