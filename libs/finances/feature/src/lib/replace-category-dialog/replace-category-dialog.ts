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
import { TranslocoDirective } from '@eam-js/core/i18n';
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
    TranslocoDirective,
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
    <form *transloco="let t; prefix: 'finances'" (submit)="onExecute($event)">
      <div icon="swap_horiz" vx-dialog-title>
        {{ t('sec-replace-category.title') }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }

          <vx-notification-box type="warning">
            {{ t('sec-replace-category.warning') }}
          </vx-notification-box>

          <transaction-category class="text-center" [category]="data.entity" />

          <transaction-category-selector
            multiple="false"
            showUncategorized="false"
            [excludedIds]="[data.entity.id]"
            [formField]="form.newCategory"
          />
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button type="button" variant="outline" vx-button (click)="onCancel()">
          {{ t('dialog.cancel') }}
        </button>
        <button type="submit" vx-button [loading]="loading()">
          <vx-icon>swap_horiz</vx-icon>
          {{ t('sec-replace-category.replace') }}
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
