import { CdkTrapFocus } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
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
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationComponent } from '@eam-js/components/notification';
import { HttpError } from '@eam-js/core/http';
import { AccountStatus } from '@eam-js/finances/api';
import { AccountsApiService } from '@eam-js/finances/data-access';

@Component({
  standalone: true,
  imports: [
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    CdkTrapFocus,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
    NotificationComponent,
    LoadingButtonDirective,
  ],
  selector: 'create-account-dialog',
  templateUrl: './create-account-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateAccountDialogComponent {
  #service = inject(AccountsApiService);
  #dialogRef = inject(MatDialogRef<CreateAccountDialogComponent>);

  formGroup = new FormGroup({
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

  error = signal('');

  onCreate() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { ...payload } = this.formGroup.getRawValue();

    this.#service
      .create({
        ...payload,
        status: AccountStatus.ACTIVE,
      })
      .subscribe({
        next: () => this.#dialogRef.close(),
        error: (err: HttpError) => this.error.set(err.message),
      });
  }

  onCancel() {
    this.#dialogRef.close();
  }
}
