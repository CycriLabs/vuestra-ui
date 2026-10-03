import {
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import {
  MatDatepicker,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { DateFormatOptions } from '@eam-js/core/l10n';
import { DateTimeDisplayComponent } from '../date-time-display';

@Component({
  selector: 'eamx-interactive-datepicker',
  imports: [ReactiveFormsModule, MatDatepickerModule, DateTimeDisplayComponent],
  template: `
    <div class="flex items-center">
      <button
        class="grow cursor-pointer text-start"
        type="button"
        (click)="openPicker()"
      >
        @if (date()) {
          <eamx-date-time [date]="date()" [options]="options()" />
        } @else {
          <span class="eamx-text-muted">{{ placeholder() }}</span>
        }
      </button>

      <div class="w-0">
        <input
          class="w-0"
          [formControl]="dateControl"
          [matDatepicker]="picker"
        />
        <mat-datepicker #picker />
      </div>
    </div>
  `,
  providers: [provideDateFnsAdapter()],
})
export class InteractiveDatepicker {
  readonly date = input<Date | string | number | null | undefined>();
  readonly options = input<DateFormatOptions>({ dateStyle: 'medium' });
  readonly placeholder = input<string>('Select date');

  readonly dateChange = output<Date | null>();

  private readonly destroyRef = inject(DestroyRef);

  protected readonly picker = viewChild.required<MatDatepicker<Date>>('picker');
  protected readonly dateControl = new FormControl<Date | null>(null);

  constructor() {
    // Sync input date to form control
    effect(() => {
      const dateValue = this.date();

      if (dateValue) {
        const dateObj = this.toDate(dateValue);
        if (dateObj) {
          // this.dateControl.setValue(dateObj, { emitEvent: false });
        }
      } else {
        // this.dateControl.setValue(null, { emitEvent: false });
      }
    });

    // Listen to form control changes
    this.dateControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(value => this.dateChange.emit(value));
  }

  openPicker() {
    this.picker().open();
  }

  private toDate(value: Date | string | number): Date | null {
    if (value instanceof Date) {
      return value;
    }
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  }
}
