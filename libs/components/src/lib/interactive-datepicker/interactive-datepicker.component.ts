import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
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
  private readonly destroyRef = inject(DestroyRef);

  readonly date = input<Date | string | number | null | undefined>();
  readonly format = input<string>('yyyy-MM-dd');
  readonly placeholder = input<string>('Select date');

  readonly dateChange = output<Date | null>();

  protected readonly dateControl = new FormControl<Date | null>(null);
  protected readonly picker = viewChild.required<MatDatepicker<Date>>('picker');

  constructor() {
    // Sync input date to form control
    effect(() => {
      const dateValue = this.date();

      if (dateValue) {
        const dateObj = this.toDate(dateValue);
        if (dateObj) {
          this.dateControl.setValue(dateObj, { emitEvent: false });
        }
      } else {
        this.dateControl.setValue(null, { emitEvent: false });
      }
    });

    // Listen to form control changes
    this.dateControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(value => {
        this.dateChange.emit(value);
      });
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
