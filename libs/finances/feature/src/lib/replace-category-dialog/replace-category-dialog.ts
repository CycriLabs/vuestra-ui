import { Component, inject, signal } from '@angular/core';
import { form, FormField, minLength, submit } from '@angular/forms/signals';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { ApiError } from '@eam-js/core/http';
import { CategoryDto, DeleteCategoryDto } from '@eam-js/finances/api';
import { CategoriesApiService } from '@eam-js/finances/data-access';
import { TransactionCategory } from '@eam-js/finances/ui';
import { indicate } from '@eam-js/utilities/rxjs';
import { lastValueFrom } from 'rxjs';
import { TransactionCategorySelector } from '../transaction-category-selector';

export interface ReplaceCategoryDialogData {
  entity: CategoryDto;
}

@Component({
  selector: 'replace-category-dialog',
  imports: [
    FormField,
    Button,
    DialogImports,
    LoadingButtonDirective,
    Icon,
    NotificationBox,
    TransactionCategorySelector,
    TransactionCategory,
  ],
  template: `
    <form (submit)="onExecute($event)">
      <div eamx-dialog-title icon="swap_horiz">Replace category</div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <eamx-notification-box type="warning">
            Replacing a category will update all transactions that are assigned
            to it with the new category. In addition, the old category will be
            deleted.
          </eamx-notification-box>

          <transaction-category class="text-center" [category]="data.entity" />

          <transaction-category-selector
            multiple="false"
            [formField]="form.newCategory"
          />
        </div>
      </div>

      <div eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          Cancel
        </button>
        <button eamx-button type="submit" [loading]="loading()">
          <eamx-icon>swap_horiz</eamx-icon> Replace
        </button>
      </div>
    </form>
  `,
})
export class ReplaceCategoryDialog {
  private readonly service = inject(CategoriesApiService);
  private readonly dialogRef = inject(DialogRef);
  protected readonly data = inject<ReplaceCategoryDialogData>(DIALOG_DATA);

  protected readonly loading = signal(false);
  protected readonly error = signal('');

  protected readonly model = signal({
    newCategory: [] as CategoryDto[],
  });

  protected readonly form = form(this.model, schemaPath => {
    minLength(schemaPath.newCategory, 1);
  });

  onExecute(event: Event) {
    event.preventDefault();

    submit(this.form, async f => {
      const payload = {
        category: this.data.entity.id,
        newCategory: f.newCategory().value()[0].id,
      } satisfies DeleteCategoryDto;

      try {
        await lastValueFrom(
          this.service
            .delete(createPayload(payload))
            .pipe(indicate(this.loading.set))
        );
        this.dialogRef.close(true);
      } catch (err: unknown) {
        this.error.set((err as ApiError).message);
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
