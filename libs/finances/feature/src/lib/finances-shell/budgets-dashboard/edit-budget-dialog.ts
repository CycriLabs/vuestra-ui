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
      <div eamx-dialog-title icon="savings">
        {{
          t('edit-title', {
            month:
              data.budget.startDate
              | translocoDate: { month: 'long', year: 'numeric' },
          })
        }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-4">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <div class="flex flex-col gap-2">
            <eamx-form-field>
              <label eamxLabel for="budgeted-spending">
                {{ t('budgeted-spending') }}
              </label>
              <input
                eamxInput
                id="budgeted-spending"
                step=".01"
                type="number"
                [formField]="form.budgetedSpending"
              />
              <eamx-hint>{{ t('budgeted-spending-hint') }}</eamx-hint>
            </eamx-form-field>
            <budget-suggestions
              [currency]="data.budget.currency"
              [suggestion]="data.suggestions?.spending ?? null"
              (picked)="form.budgetedSpending().value.set($event)"
            />
          </div>

          <div class="flex flex-col gap-2">
            <eamx-form-field>
              <label eamxLabel for="expected-income">
                {{ t('expected-income') }}
              </label>
              <input
                eamxInput
                id="expected-income"
                step=".01"
                type="number"
                [formField]="form.expectedIncome"
              />
              <eamx-hint>{{ t('expected-income-hint') }}</eamx-hint>
            </eamx-form-field>
            <budget-suggestions
              [currency]="data.budget.currency"
              [suggestion]="data.suggestions?.income ?? null"
              (picked)="form.expectedIncome().value.set($event)"
            />
          </div>
        </div>
      </div>

      <div align="end" eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          [disabled]="form().submitting()"
          (click)="dialogRef.close(false)"
        >
          {{ t('cancel') }}
        </button>
        <button
          eamx-button
          type="submit"
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <eamx-icon>check</eamx-icon>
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
