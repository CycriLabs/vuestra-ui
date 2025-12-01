import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {
  MatError,
  MatFormField,
  MatHint,
  MatLabel,
} from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Button } from '@eam-js/components/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SelectComponent } from '@eam-js/components/select';
import { translate, TranslocoDirective } from '@eam-js/core/i18n';
import {
  CreatePersonDto,
  PersonDto,
  PersonType,
  PersonTypeMapping,
} from '@eam-js/persons/api';
import { PersonsOverviewStore } from '../persons-overview/persons-overview-store';

export interface CreatePersonDialogData {
  entity: PersonDto | null;
}

@Component({
  selector: 'create-person-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatError,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    TranslocoDirective,
    ApiErrorBox,
    Button,
    Icon,
    SelectComponent,
    LoadingButtonDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'persons.createPersonDialog'"
      [formGroup]="formGroup"
      (ngSubmit)="onCreate()"
    >
      <div mat-dialog-title>
        {{ t(mode() === 'CREATE' ? 'createTitle' : 'editTitle') }}
      </div>

      <div mat-dialog-content>
        <div class="flex flex-col gap-2 pt-2">
          @if (error(); as error) {
            <eamx-api-error-box [mutation]="mutation" />
          }

          <eamx-select
            bindValue="value"
            formControlName="personType"
            [items]="personTypeOptions"
            [placeholder]="t('personType')"
          />

          <mat-form-field>
            <mat-label>{{ t('firstName') }}</mat-label>
            <input formControlName="firstName" matInput type="text" />
            @if (isInvalid('firstName')) {
              <mat-error>{{ t('firstNameError') }}</mat-error>
            } @else {
              <mat-hint> {{ t('firstNameHint') }} </mat-hint>
            }
          </mat-form-field>

          <mat-form-field>
            <mat-label>{{ t('lastName') }}</mat-label>
            <input formControlName="lastName" matInput type="text" />
            <mat-hint> {{ t('lastNameHint') }} </mat-hint>
          </mat-form-field>

          <mat-form-field>
            <mat-label>{{ t('email') }}</mat-label>
            <input formControlName="email" matInput type="email" />
            @if (isInvalid('email')) {
              <mat-error>{{ t('emailError') }}</mat-error>
            } @else {
              <mat-hint> {{ t('emailHint') }} </mat-hint>
            }
          </mat-form-field>
        </div>
      </div>

      <div mat-dialog-actions>
        <button
          eamxButton
          tabindex="-1"
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          {{ t('cancel') }}
        </button>
        <button eamx-button type="submit" [loading]="loading()">
          <eamx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }}</eamx-icon>
          {{ t(mode() === 'CREATE' ? 'create' : 'update') }}
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreatePersonDialog {
  private readonly store = inject(PersonsOverviewStore);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly data = inject<CreatePersonDialogData>(MAT_DIALOG_DATA);

  protected readonly formGroup = new FormGroup({
    personType: new FormControl<PersonType>('NATURAL', {
      validators: Validators.required,
      nonNullable: true,
    }),
    firstName: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
    lastName: new FormControl<string>(''),
    email: new FormControl<string>('', {
      validators: [Validators.required, Validators.email],
      nonNullable: true,
    }),
  });

  protected readonly personTypeOptions = Object.entries(PersonTypeMapping).map(
    ([value, label]) => ({ value, label: translate(label) })
  );

  protected readonly mode = computed(() => (this.data ? 'UPDATE' : 'CREATE'));
  protected readonly mutation = this.store.createPersonMutation;
  protected readonly error = this.store.createPersonMutation.error;
  protected readonly loading = this.store.createPersonMutation.isPending;

  constructor() {
    if (!this.data || !this.data.entity) {
      return;
    }
    this.formGroup.patchValue(this.data.entity);
  }

  onCreate() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const payload = {
      ...this.formGroup.getRawValue(),
    } satisfies CreatePersonDto;

    this.store.createPersonMutation.mutate(
      { payload },
      {
        onSuccess: () => this.dialogRef.close(true),
      }
    );
  }

  onCancel() {
    this.dialogRef.close(false);
  }

  protected isInvalid(controlName: string) {
    const control = this.formGroup.get(controlName);
    return control?.invalid && control.touched;
  }
}
