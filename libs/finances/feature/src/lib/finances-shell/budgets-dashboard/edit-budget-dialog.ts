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
import { BudgetDto, BudgetSuggestionsDto } from '@eam-js/finances/api';
import { BudgetsApiService } from '@eam-js/finances/data-access';
import { BudgetSuggestions } from '@eam-js/finances/ui';
import { lastValueFrom } from 'rxjs';
import { TranslocoDatePipe } from '@eam-js/core/l10n';

export interface EditBudgetDialogData {
  budget: BudgetDto;
  suggestions: BudgetSuggestionsDto | null;
}

/**
 * Plans the spending and the expected income of a month.
 */
@Component({
  selector: 'edit-budget-dialog',
  imports: [
    TranslocoDatePipe,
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
      <div icon="savings" vx-dialog-title>
        {{
          t('edit-title', {
            month:
              data.budget.startDate
              | translocoDate: { month: 'long', year: 'numeric' },
          })
        }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-4">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }

          <div class="flex flex-col gap-2">
            <vx-form-field>
              <label for="budgeted-spending" vxLabel>
                {{ t('budgeted-spending') }}
              </label>
              <input
                id="budgeted-spending"
                step=".01"
                type="number"
                vxInput
                [formField]="form.budgetedSpending"
              />
              <vx-hint>{{ t('budgeted-spending-hint') }}</vx-hint>
            </vx-form-field>
            <budget-suggestions
              [currency]="data.budget.currency"
              [suggestion]="data.suggestions?.spending ?? null"
              (picked)="form.budgetedSpending().value.set($event)"
            />
          </div>

          <div class="flex flex-col gap-2">
            <vx-form-field>
              <label for="expected-income" vxLabel>
                {{ t('expected-income') }}
              </label>
              <input
                id="expected-income"
                step=".01"
                type="number"
                vxInput
                [formField]="form.expectedIncome"
              />
              <vx-hint>{{ t('expected-income-hint') }}</vx-hint>
            </vx-form-field>
            <budget-suggestions
              [currency]="data.budget.currency"
              [suggestion]="data.suggestions?.income ?? null"
              (picked)="form.expectedIncome().value.set($event)"
            />
          </div>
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
export class EditBudgetDialog {
  private readonly service = inject(BudgetsApiService);
  protected readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  protected readonly data = inject<EditBudgetDialogData>(DIALOG_DATA);

  readonly error = signal('');

  protected readonly model = signal({
    budgetedSpending: this.data.budget.budgetedSpending ?? 0,
    expectedIncome: this.data.budget.expectedIncome ?? 0,
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.budgetedSpending);
      required(schemaPath.expectedIncome);
      min(schemaPath.budgetedSpending, 0);
      min(schemaPath.expectedIncome, 0);
    },
    {
      submission: {
        action: async f => {
          try {
            await lastValueFrom(
              this.service.update(
                this.data.budget.month,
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
