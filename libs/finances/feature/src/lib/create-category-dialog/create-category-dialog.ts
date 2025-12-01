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
import { LabelComponent } from '@eam-js/components/label';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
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
import { indicate } from '@eam-js/utilities/rxjs';
import { Observable } from 'rxjs';

export interface CreateCategoryDialogData {
  entity: CategoryDto | null;
}

@Component({
  selector: 'create-category-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    Button,
    Icon,
    LabelComponent,
    LoadingButtonDirective,
    NotificationComponent,
    CategoryIconSelector,
  ],
  template: `
    <form [formGroup]="formGroup" (ngSubmit)="onExecute()">
      <div mat-dialog-title>
        {{ mode() === 'CREATE' ? 'Create new category' : 'Update category' }}
      </div>

      <div mat-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification type="error">
              {{ error() }}
            </eamx-notification>
          }

          <eamx-label
            class="text-center"
            [color]="formGroup.controls.color.value"
            [label]="formGroup.controls.name.value"
            [prependIcon]="formGroup.controls.icon.value"
          />

          <mat-form-field>
            <mat-label>Name</mat-label>
            <input formControlName="name" matInput type="text" />
            <mat-hint> Pick a short name for the category. </mat-hint>
          </mat-form-field>

          <mat-form-field>
            <mat-label>Color</mat-label>
            <input formControlName="color" matInput type="color" />
            <mat-hint> Specify the color of your category. </mat-hint>
          </mat-form-field>

          <div>
            <mat-label>Icon</mat-label>
            <category-icon-selector (iconSelected)="onIconSelected($event)" />
          </div>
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
          <eamx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }}</eamx-icon>
          {{ mode() === 'CREATE' ? 'Create' : 'Update' }}
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateCategoryDialog {
  private readonly service = inject(CategoriesApiService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly data = inject<CreateCategoryDialogData>(MAT_DIALOG_DATA);

  readonly formGroup = new FormGroup({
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

  readonly mode = computed(() => (this.data ? 'UPDATE' : 'CREATE'));
  readonly loading = signal(false);
  readonly error = signal('');

  constructor() {
    if (!this.data || !this.data.entity) {
      return;
    }
    this.formGroup.patchValue(this.data.entity);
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
            this.service.create(payload)
        : (payload: ProcessRequestDto<UpdateCategoryDto>) =>
            this.service.update(this.data.entity!.id, payload);
    (serviceMethod(createPayload(payload)) as Observable<unknown>)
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
