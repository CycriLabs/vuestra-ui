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
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationComponent } from '@eam-js/components/notification';
import { HttpError } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import { CategoryDto, DeleteCategoryDto } from '@eam-js/finances/api';
import { CategoriesApiService } from '@eam-js/finances/data-access';
import { TransactionCategory } from '@eam-js/finances/ui';
import { indicate } from '@eam-js/utilities/rxjs';
import { TransactionCategorySelector } from '../transaction-category-selector';

export interface ReplaceCategoryDialogData {
  entity: CategoryDto;
}

@Component({
  selector: 'replace-category-dialog',
  imports: [
    ReactiveFormsModule,
    MatButton,
    MatDialogModule,
    MatIcon,
    LoadingButtonDirective,
    NotificationComponent,
    TransactionCategorySelector,
    TransactionCategory,
  ],
  template: `
    <form [formGroup]="formGroup" (ngSubmit)="onExecute()">
      <div mat-dialog-title>Replace category</div>

      <div mat-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification type="error">
              {{ error() }}
            </eamx-notification>
          }

          <eamx-notification type="warning">
            Replacing a category will update all transactions that are assigned
            to it with the new category. In addition, the old category will be
            deleted.
          </eamx-notification>

          <transaction-category class="text-center" [category]="data.entity" />

          <transaction-category-selector
            formControlName="newCategory"
            multiple="false"
          />
        </div>
      </div>

      <div mat-dialog-actions>
        <button mat-stroked-button type="button" (click)="onCancel()">
          Cancel
        </button>
        <button mat-raised-button type="submit" [loading]="loading()">
          <mat-icon>swap_horiz</mat-icon> Replace
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReplaceCategoryDialog {
  private readonly service = inject(CategoriesApiService);
  private readonly dialogRef = inject(MatDialogRef);
  protected readonly data = inject<ReplaceCategoryDialogData>(MAT_DIALOG_DATA);

  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly formGroup = new FormGroup({
    category: new FormControl<CategoryDto | null>(null, {
      validators: Validators.required,
      nonNullable: true,
    }),
    newCategory: new FormControl<CategoryDto | null>(null, {
      validators: Validators.required,
      nonNullable: true,
    }),
  });

  constructor() {
    if (this.data) {
      this.formGroup.patchValue({
        category: this.data.entity,
      });
    }
  }

  onExecute() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const payload = {
      category: this.formGroup.value.category!.id,
      newCategory: this.formGroup.value.newCategory!.id,
    } satisfies DeleteCategoryDto;
    this.service
      .delete(createPayload(payload))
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
