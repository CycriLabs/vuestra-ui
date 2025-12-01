import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Button } from '@eam-js/components/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationComponent } from '@eam-js/components/notification';
import { HttpError } from '@eam-js/core/http';
import { createPayload, ProcessRequestDto } from '@eam-js/core/processes';
import {
  AccountDto,
  AccountStatus,
  CreateAccountDto,
} from '@eam-js/finances/api';
import { AccountsApiService } from '@eam-js/finances/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { Observable } from 'rxjs';

export interface CreateAccountDialogData {
  entity: AccountDto | null;
}

@Component({
  selector: 'create-account-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    Button,
    Icon,
    LoadingButtonDirective,
    NotificationComponent,
  ],
  template: `
    <form [formGroup]="formGroup" (ngSubmit)="onExecute()">
      <div mat-dialog-title>
        {{ mode() === 'CREATE' ? 'Create new account' : 'Update account' }}
      </div>

      <div mat-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification type="error">
              {{ error() }}
            </eamx-notification>
          }

          <mat-form-field>
            <mat-label>Name</mat-label>
            <input formControlName="name" matInput type="text" />
            <mat-hint> Pick a short name for the account. </mat-hint>
          </mat-form-field>

          <mat-form-field>
            <mat-label>Description</mat-label>
            <input formControlName="description" matInput type="text" />
            <mat-hint>
              Optionally add a description for your account.
            </mat-hint>
          </mat-form-field>

          <mat-form-field>
            <mat-label>Currency</mat-label>
            <input formControlName="currency" matInput type="text" />
            <mat-hint> Specify the main currency of your account. </mat-hint>
          </mat-form-field>
        </div>
      </div>

      <div mat-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          Cancel
        </button>
        <button eamx-button type="submit" [loading]="loading()">
          <eamx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }} </eamx-icon>
          {{ mode() === 'CREATE' ? 'Create' : 'Update' }}
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateAccountDialog {
  private readonly service = inject(AccountsApiService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly data = inject<CreateAccountDialogData>(MAT_DIALOG_DATA);

  readonly formGroup = new FormGroup({
    name: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
    description: new FormControl<string>(''),
    currency: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
  });

  readonly mode = computed(() => (this.data ? 'UPDATE' : 'CREATE'));
  readonly loading = signal(false);
  readonly error = signal('');

  constructor() {
    if (this.data?.entity) {
      this.formGroup.patchValue(this.data.entity);
    }
  }

  onExecute() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { ...payload } = this.formGroup.getRawValue();

    const serviceMethod =
      this.mode() === 'CREATE'
        ? (payload: ProcessRequestDto<CreateAccountDto>) =>
            this.service.create(payload)
        : (payload: ProcessRequestDto<CreateAccountDto>) =>
            this.service.update(this.data.entity!.id, payload);
    (
      serviceMethod(
        createPayload({
          ...payload,
          status: AccountStatus.ACTIVE,
        })
      ) as Observable<unknown>
    )
      .pipe(indicate(this.loading.set))
      .subscribe({
        next: () => this.dialogRef.close(true),
        error: (err: HttpError) => this.error.set(err.message),
      });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
