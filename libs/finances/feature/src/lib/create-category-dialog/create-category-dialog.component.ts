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
import { LabelComponent } from '@eam-js/components/label';
import { NotificationComponent } from '@eam-js/components/notification';
import { HttpError } from '@eam-js/core/http';
import { createPayload, ProcessRequestDto } from '@eam-js/core/processes';
import {
  CategoryDto,
  CreateCategoryDto,
  UpdateCategoryDto,
} from '@eam-js/finances/api';
import { CategoriesApiService } from '@eam-js/finances/data-access';
import { CategoryIconSelector } from '@eam-js/finances/ui';
import { Observable } from 'rxjs';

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
    CategoryIconSelector,
  ],
  selector: 'create-category-dialog',
  templateUrl: './create-category-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateCategoryDialogComponent {
  #service = inject(CategoriesApiService);
  #dialogRef = inject(MatDialogRef<CreateCategoryDialogComponent>);
  #data = inject<{ entity: CategoryDto }>(MAT_DIALOG_DATA);

  formGroup = new FormGroup({
    name: new FormControl<string>('Uncategorized', {
      validators: Validators.required,
      nonNullable: true,
    }),
    color: new FormControl<string>('#737373', {
      validators: Validators.required,
      nonNullable: true,
    }),
    icon: new FormControl<string>('category', {
      validators: Validators.required,
      nonNullable: true,
    }),
  });

  mode = computed(() => (this.#data ? 'UPDATE' : 'CREATE'));
  error = signal('');

  constructor() {
    effect(() => {
      if (!this.#data) {
        return;
      }
      this.formGroup.patchValue(this.#data.entity);
    });
  }

  onIconSelected(icon: string) {
    this.formGroup.get('icon')?.setValue(icon);
  }

  onExecute() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { ...payload } = this.formGroup.getRawValue();

    const serviceMethod =
      this.mode() === 'CREATE'
        ? (payload: ProcessRequestDto<CreateCategoryDto>) =>
            this.#service.create(payload)
        : (payload: ProcessRequestDto<UpdateCategoryDto>) =>
            this.#service.update(this.#data.entity.id, payload);
    (serviceMethod(createPayload(payload)) as Observable<unknown>).subscribe({
      next: () => this.#dialogRef.close(true),
      error: (err: HttpError) => this.error.set(err.message),
    });
  }

  onCancel() {
    this.#dialogRef.close(false);
  }
}
