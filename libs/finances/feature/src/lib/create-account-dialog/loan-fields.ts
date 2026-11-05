import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { LoanRateTypeNames, LoanRateTypes } from '@vuestra/finances/api';
import { LoanModel } from './account-details-model';

@Component({
  selector: 'loan-fields',
  imports: [FormField, FormFieldImports, Input, Select, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <vx-form-field>
        <label for="loan-initial-balance" vxLabel>
          {{ t('sec-accounts.loan-amount') }}
        </label>
        <input
          id="loan-initial-balance"
          step=".01"
          type="number"
          vxInput
          [formField]="fields().initialBalance"
        />
      </vx-form-field>

      <vx-form-field>
        <label for="loan-term" vxLabel>
          {{ t('sec-accounts.term-in-months') }}
        </label>
        <input
          id="loan-term"
          step="1"
          type="number"
          vxInput
          [formField]="fields().termMonths"
        />
      </vx-form-field>

      <vx-form-field>
        <label for="loan-interest-rate" vxLabel>
          {{ t('sec-accounts.interest-rate') }} (%)
        </label>
        <input
          id="loan-interest-rate"
          step=".01"
          type="number"
          vxInput
          [formField]="fields().interestRate"
        />
      </vx-form-field>

      <vx-form-field>
        <label for="loan-rate-type" vxLabel>
          {{ t('sec-accounts.rate-type') }}
        </label>
        <vx-select
          bindValue="value"
          id="loan-rate-type"
          [formField]="fields().rateType"
          [items]="rateTypes"
          [searchable]="false"
        />
      </vx-form-field>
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
