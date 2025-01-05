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
import { LabelComponent } from '@eam-js/components/label';
import { NotificationComponent } from '@eam-js/components/notification';
import { HttpError } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import { CategoriesApiService } from '@eam-js/finances/data-access';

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
    LabelComponent,
    NotificationComponent,
  ],
  selector: 'create-category-dialog',
  templateUrl: './create-category-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateCategoryDialogComponent {
  #service = inject(CategoriesApiService);
  #dialogRef = inject(MatDialogRef<CreateCategoryDialogComponent>);

  formGroup = new FormGroup({
    name: new FormControl<string>('Uncategorized', {
      validators: Validators.required,
      nonNullable: true,
    }),
    color: new FormControl<string>('#737373', {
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

    this.#service.create(createPayload(payload)).subscribe({
      next: () => this.#dialogRef.close(),
      error: (err: HttpError) => this.error.set(err.message),
    });
  }

  onCancel() {
    this.#dialogRef.close();
  }
}
