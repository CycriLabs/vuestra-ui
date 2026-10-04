import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { Select } from '@eam-js/components/select';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { LoanRateTypeNames, LoanRateTypes } from '@eam-js/finances/api';
import { LoanModel } from './account-details-model';

@Component({
  selector: 'loan-fields',
  imports: [FormField, FormFieldImports, Input, Select, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <eamx-form-field>
        <label eamxLabel for="loan-initial-balance">
          {{ t('sec-accounts.loan-amount') }}
        </label>
        <input
          eamxInput
          id="loan-initial-balance"
          step=".01"
          type="number"
          [formField]="fields().initialBalance"
        />
      </eamx-form-field>

      <eamx-form-field>
        <label eamxLabel for="loan-term">
          {{ t('sec-accounts.term-in-months') }}
        </label>
        <input
          eamxInput
          id="loan-term"
          step="1"
          type="number"
          [formField]="fields().termMonths"
        />
      </eamx-form-field>

      <eamx-form-field>
        <label eamxLabel for="loan-interest-rate">
          {{ t('sec-accounts.interest-rate') }} (%)
        </label>
        <input
          eamxInput
          id="loan-interest-rate"
          step=".01"
          type="number"
          [formField]="fields().interestRate"
        />
      </eamx-form-field>

      <eamx-form-field>
        <label eamxLabel for="loan-rate-type">
          {{ t('sec-accounts.rate-type') }}
        </label>
        <eamx-select
          bindValue="value"
          id="loan-rate-type"
          [formField]="fields().rateType"
          [items]="rateTypes"
          [searchable]="false"
        />
      </eamx-form-field>
    </ng-container>
  `,
  host: { class: 'grid grid-cols-2 gap-x-3 gap-y-2' },
})
export class LoanFields {
  readonly fields = input.required<FieldTree<LoanModel>>();

  protected readonly rateTypes = LoanRateTypes.map(value => ({
    value,
    label: LoanRateTypeNames[value],
  }));
}
