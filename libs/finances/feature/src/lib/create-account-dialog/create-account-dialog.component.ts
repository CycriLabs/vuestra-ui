import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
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
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    LoadingButtonDirective,
    NotificationComponent,
  ],
  selector: 'create-account-dialog',
  templateUrl: './create-account-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateAccountDialogComponent {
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
    effect(() => {
      if (this.data?.entity) {
        this.formGroup.patchValue(this.data.entity);
      }
    });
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
