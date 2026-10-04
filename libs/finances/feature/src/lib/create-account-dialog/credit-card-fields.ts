import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { CreditCardModel } from './account-details-model';

@Component({
  selector: 'credit-card-fields',
  imports: [FormField, FormFieldImports, Input, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-accounts'">
      <eamx-form-field>
        <label eamxLabel for="cc-available-credit">
          {{ t('available-credit') }}
        </label>
        <input
          eamxInput
          id="cc-available-credit"
          step=".01"
          type="number"
          [formField]="fields().availableCredit"
        />
      </eamx-form-field>

      <eamx-form-field>
        <label eamxLabel for="cc-minimum-payment">
          {{ t('minimum-payment') }}
        </label>
        <input
          eamxInput
          id="cc-minimum-payment"
          step=".01"
          type="number"
          [formField]="fields().minimumPayment"
        />
      </eamx-form-field>

      <eamx-form-field>
        <label eamxLabel for="cc-apr">{{ t('apr') }} (%)</label>
        <input
          eamxInput
          id="cc-apr"
          step=".01"
          type="number"
          [formField]="fields().apr"
        />
      </eamx-form-field>

      <eamx-form-field>
        <label eamxLabel for="cc-annual-fee">{{ t('annual-fee') }}</label>
        <input
          eamxInput
          id="cc-annual-fee"
          step=".01"
          type="number"
          [formField]="fields().annualFee"
        />
      </eamx-form-field>

      <eamx-form-field>
        <label eamxLabel for="cc-expiration">
          {{ t('expiration-date') }}
        </label>
        <input
          eamxInput
          id="cc-expiration"
          type="month"
          [formField]="fields().expirationMonth"
        />
      </eamx-form-field>
    </ng-container>
  `,
  host: { class: 'grid grid-cols-2 gap-x-3 gap-y-2' },
})
export class CreditCardFields {
  readonly fields = input.required<FieldTree<CreditCardModel>>();
}
