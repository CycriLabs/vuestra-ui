import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  OnChanges,
  output,
  SimpleChanges,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApplicationError } from '@eam-js/core';

@Component({
  standalone: true,
  imports: [DatePipe, MatButtonModule, MatIconModule],
  selector: 'eamx-error-container',
  templateUrl: './error-container.component.html',
  styleUrls: ['./error-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorContainerComponent implements OnChanges {
  errors = input<ApplicationError[]>([]);

  clearAll = output<void>();

  index = 0;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['errors']) {
      this.index = 0;
    }
  }

  previous() {
    this.index = Math.max(0, --this.index);
  }

  next() {
    this.index = Math.min(this.errors.length - 1, ++this.index);
  }

  onClearAll() {
    this.clearAll.emit();
  }
}
