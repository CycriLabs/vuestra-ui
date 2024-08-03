import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { AccountsApiService } from '@eam-js/finances/data-access';
import { AccountStatus } from '@eam-js/finances/api';
import { MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LoadingButtonModule } from '@eam-js/components/loading-button';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    CdkTrapFocus,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    ReactiveFormsModule,
    LoadingButtonModule,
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
      .subscribe(() => {
        this.#dialogRef.close();
      });
  }

  onCancel() {
    this.#dialogRef.close();
  }
}
