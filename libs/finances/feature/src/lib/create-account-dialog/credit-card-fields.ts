import { Component, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { CreditCardModel } from './account-details-model';

@Component({
  selector: 'credit-card-fields',
  imports: [FormField, FormFieldImports, Input, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-accounts'">
      <vx-form-field>
        <label for="cc-available-credit" vxLabel>
          {{ t('available-credit') }}
        </label>
        <input
          id="cc-available-credit"
          step=".01"
          type="number"
          vxInput
          [formField]="fields().availableCredit"
        />
      </vx-form-field>

      <vx-form-field>
        <label for="cc-minimum-payment" vxLabel>
          {{ t('minimum-payment') }}
        </label>
        <input
          id="cc-minimum-payment"
          step=".01"
          type="number"
          vxInput
          [formField]="fields().minimumPayment"
        />
      </vx-form-field>

      <vx-form-field>
        <label for="cc-apr" vxLabel>{{ t('apr') }} (%)</label>
        <input
          id="cc-apr"
          step=".01"
          type="number"
          vxInput
          [formField]="fields().apr"
        />
      </vx-form-field>

      <vx-form-field>
        <label for="cc-annual-fee" vxLabel>{{ t('annual-fee') }}</label>
        <input
          id="cc-annual-fee"
          step=".01"
          type="number"
          vxInput
          [formField]="fields().annualFee"
        />
      </vx-form-field>

      <vx-form-field>
        <label for="cc-expiration" vxLabel>
          {{ t('expiration-date') }}
        </label>
        <input
          id="cc-expiration"
          type="month"
          vxInput
          [formField]="fields().expirationMonth"
        />
      </vx-form-field>
    </ng-container>
  `,
  host: { class: 'grid grid-cols-2 gap-x-3 gap-y-2' },
})
export class CreditCardFields {
  readonly fields = input.required<FieldTree<CreditCardModel>>();
}
