import { Component, computed, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { AccountType } from '@eam-js/finances/api';
import { AccountModel } from './account-details-model';
import { CreditCardFields } from './credit-card-fields';
import { LoanFields } from './loan-fields';
import { PropertyFields } from './property-fields';
import { VehicleFields } from './vehicle-fields';

const TITLES: Partial<Record<AccountType, string>> = {
  CREDIT_CARD: 'details-credit-card',
  LOAN: 'details-loan',
  PROPERTY: 'details-property',
  VEHICLE: 'details-vehicle',
};

/**
 * The fields of the type-specific details of the selected account type.
 */
@Component({
  selector: 'account-details-fields',
  imports: [
    TranslocoDirective,
    CreditCardFields,
    LoanFields,
    PropertyFields,
    VehicleFields,
  ],
  template: `
    @if (title(); as title) {
      <span
        *transloco="let t; prefix: 'finances.sec-accounts'"
        class="eamx-text-semibold mt-2"
      >
        {{ t(title) }}
      </span>
    }
    @switch (form().type().value()) {
      @case ('CREDIT_CARD') {
        <credit-card-fields [fields]="form().creditCard" />
      }
      @case ('LOAN') {
        <loan-fields [fields]="form().loan" />
      }
      @case ('PROPERTY') {
        <property-fields [fields]="form().property" />
      }
      @case ('VEHICLE') {
        <vehicle-fields [fields]="form().vehicle" />
      }
    }
  `,
  host: { class: 'flex flex-col gap-2' },
})
export class AccountDetailsFields {
  readonly form = input.required<FieldTree<AccountModel>>();

  protected readonly title = computed(() => {
    const type = this.form().type().value();
    return type ? TITLES[type] : undefined;
  });
}
