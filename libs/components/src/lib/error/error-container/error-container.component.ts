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
import { ApplicationError } from '@eam-js/core';

@Component({
  imports: [DatePipe, MatButtonModule, MatIconModule],
  selector: 'eamx-error-container',
  templateUrl: './error-container.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-block mb-2' },
})
export class ErrorContainerComponent {
  errors = input<ApplicationError[]>([]);

  clearAll = output<void>();

  index = linkedSignal({
    source: this.errors,
    computation: () => 0,
  });
  error = computed(() => this.errors()[this.index()]);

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
