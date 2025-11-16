import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
} from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { filter, map } from 'rxjs';

@Component({
  selector: 'date-range-filter',
  imports: [ReactiveFormsModule, MatDatepickerModule, MatFormFieldModule],
  template: ` <mat-form-field>
    <mat-date-range-input [formGroup]="rangeFormGroup" [rangePicker]="picker">
      <input formControlName="start" matStartDate placeholder="Start date" />
      <input formControlName="end" matEndDate placeholder="End date" />
    </mat-date-range-input>
    <mat-datepicker-toggle matIconSuffix [for]="picker" />
    <mat-date-range-picker #picker />
  </mat-form-field>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideDateFnsAdapter()],
})
export class DateRangeFilterComponent {
  readonly start = input<Date>();
  readonly end = input<Date>();

  protected readonly rangeFormGroup = new FormGroup({
    start: new FormControl<Date>(new Date(), {
      validators: Validators.required,
      nonNullable: true,
    }),
    end: new FormControl<Date>(new Date(), {
      validators: Validators.required,
      nonNullable: true,
    }),
  });

  readonly dateRangeChanged = outputFromObservable(
    this.rangeFormGroup.valueChanges.pipe(
      filter(() => this.rangeFormGroup.valid),
      filter(value => value.start != this.start() && value.end != this.end()),
      map(() => this.rangeFormGroup.getRawValue())
    )
  );

  constructor() {
    effect(() =>
      this.rangeFormGroup.patchValue({
        start: this.start(),
        end: this.end(),
      })
    );
  }
}
