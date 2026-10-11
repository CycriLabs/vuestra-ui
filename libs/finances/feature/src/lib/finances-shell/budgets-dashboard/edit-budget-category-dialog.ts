import { Component, inject, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  min,
  required,
} from '@angular/forms/signals';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import {
  BudgetCategoryDto,
  BudgetDto,
  BudgetSuggestionDto,
} from '@eam-js/finances/api';
import { BudgetsApiService } from '@eam-js/finances/data-access';
import { BudgetSuggestions } from '@eam-js/finances/ui';
import { lastValueFrom } from 'rxjs';

export interface EditBudgetCategoryDialogData {
  budget: BudgetDto;
  category: BudgetCategoryDto;
  /** Translated name of the category. */
  label: string;
  suggestion: BudgetSuggestionDto | null;
}

/**
 * Allocates part of a month's budget to a category.
 */
@Component({
  selector: 'edit-budget-category-dialog',
  imports: [
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    TranslocoDirective,
    BudgetSuggestions,
  ],
  template: `
    <form *transloco="let t; prefix: 'finances.sec-budgets'" [formRoot]="form">
      <div icon="category" vx-dialog-title>
        {{ t('edit-category-title', { name: data.label }) }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-4">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }

          <vx-form-field>
            <label for="category-budgeted-spending" vxLabel>
              {{ t('budgeted-spending') }}
            </label>
            <input
              id="category-budgeted-spending"
              step=".01"
              type="number"
              vxInput
              [formField]="form.budgetedSpending"
            />
            <vx-hint>{{ t('category-budgeted-spending-hint') }}</vx-hint>
          </vx-form-field>

          <budget-suggestions
            [currency]="data.budget.currency"
            [suggestion]="data.suggestion"
            (picked)="form.budgetedSpending().value.set($event)"
          />
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="form().submitting()"
          (click)="dialogRef.close(false)"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <vx-icon>check</vx-icon>
          {{ t('save') }}
        </button>
      </div>
    </form>
  `,
})
export class EditBudgetCategoryDialog {
  private readonly service = inject(BudgetsApiService);
  protected readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  protected readonly data = inject<EditBudgetCategoryDialogData>(DIALOG_DATA);

  readonly error = signal('');

  protected readonly model = signal({
    budgetedSpending: this.data.category.budgetedSpending,
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.budgetedSpending);
      min(schemaPath.budgetedSpending, 0);
    },
    {
      submission: {
        action: async f => {
          try {
            await lastValueFrom(
              this.service.updateCategory(
                this.data.budget.month,
                this.data.category.categoryId,
                createPayload(f().value())
              )
            );
            this.dialogRef.close(true);
          } catch (err: unknown) {
            this.error.set((err as ApiError).message);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}
