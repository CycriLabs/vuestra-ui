import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import {
  MatDatepicker,
  MatDatepickerModule,
} from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'eamx-interactive-datepicker',
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `
    <div class="flex items-center">
      <button
        class="cursor-pointer rounded px-1 hover:underline focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
        type="button"
        [attr.aria-label]="'Change date: ' + (date() | date: format())"
        (click)="openPicker()"
      >
        @if (date()) {
          {{ date() | date: format() }}
        } @else {
          <span class="text-gray-400">{{ placeholder() }}</span>
        }
      </button>
      <div class="hidden">
        <mat-form-field>
          <input
            matInput
            [formControl]="dateControl"
            [matDatepicker]="picker"
          />
          <mat-datepicker #picker />
        </mat-form-field>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideDateFnsAdapter()],
  host: {
    class: 'inline-block',
  },
})
export class InteractiveDatepickerComponent {
  readonly date = input<Date | string | number | null | undefined>();
  readonly format = input<string>('yyyy-MM-dd');
  readonly placeholder = input<string>('Select date');

  readonly dateChange = output<Date | null>();

  protected readonly dateControl = new FormControl<Date | null>(null);
  protected readonly picker = viewChild.required<MatDatepicker<Date>>('picker');

  private readonly dateSignal = signal<
    Date | string | number | null | undefined
  >(undefined);

  constructor() {
    // Sync input date to internal signal and form control
    effect(() => {
      const dateValue = this.date();
      this.dateSignal.set(dateValue);

      if (dateValue) {
        const dateObj = this.toDate(dateValue);
        this.dateControl.setValue(dateObj, { emitEvent: false });
      } else {
        this.dateControl.setValue(null, { emitEvent: false });
      }
    });

    // Listen to form control changes
    effect(() => {
      const subscription = this.dateControl.valueChanges.subscribe(value => {
        this.dateChange.emit(value);
      });

      return () => subscription.unsubscribe();
    });
  }

  openPicker() {
    this.picker().open();
  }

  private toDate(value: Date | string | number): Date {
    if (value instanceof Date) {
      return value;
    }
    return new Date(value);
  }
}
