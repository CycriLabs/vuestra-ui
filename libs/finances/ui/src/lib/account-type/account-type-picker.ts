import { booleanAttribute, Component, input, model } from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  AccountClassifications,
  AccountType,
  AccountTypes,
  AccountTypeTraits,
} from '@vuestra/finances/api';
import { AccountTypeIcons } from './account-type-icons';

const GROUPS = AccountClassifications.map(classification => ({
  classification,
  types: AccountTypes.filter(
    type => AccountTypeTraits[type].classification === classification
  ).map(type => ({ type, icon: AccountTypeIcons[type] })),
}));

/**
 * Tile picker for the account type, grouped by assets and liabilities.
 */
@Component({
  selector: 'account-type-picker',
  imports: [Icon, TranslocoDirective],
  template: `
    <div
      *transloco="let t; prefix: 'finances'"
      class="flex flex-col gap-3"
      role="radiogroup"
      [attr.aria-disabled]="disabled()"
    >
      @for (group of groups; track group.classification) {
        <div class="flex flex-col gap-1.5">
          <span class="text-muted-foreground text-xs uppercase">
            {{ t('account-classifications.' + group.classification) }}
          </span>
          <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
            @for (option of group.types; track option.type) {
              <button
                class="group hover:bg-muted aria-checked:border-primary aria-checked:bg-primary/5 flex items-center gap-2 rounded-md border px-3 py-2 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                role="radio"
                type="button"
                [attr.aria-checked]="value() === option.type"
                [disabled]="disabled() && value() !== option.type"
                (click)="select(option.type)"
              >
                <vx-icon
                  class="text-muted-foreground group-aria-checked:text-primary"
                >
                  {{ option.icon }}
                </vx-icon>
                <span class="truncate text-sm">
                  {{ t('account-types.' + option.type) }}
                </span>
              </button>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class AccountTypePicker implements FormValueControl<AccountType | null> {
  readonly value = model<AccountType | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly groups = GROUPS;

  select(type: AccountType) {
    if (!this.disabled()) {
      this.value.set(type);
    }
  }
}
