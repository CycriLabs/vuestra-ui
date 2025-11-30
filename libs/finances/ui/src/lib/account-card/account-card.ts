import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardImports } from '@eam-js/components/card';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { AccountDto } from '@eam-js/finances/api';
import { AccountStatus } from '../account-status';

@Component({
  selector: 'account-card',
  imports: [RouterLink, ...CardImports, TranslocoDirective, AccountStatus],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <eamx-card
        appearance="outlined"
        class="w-full cursor-pointer"
        [routerLink]="['/finances', 'accounts', account().id]"
      >
        <eamx-card-header>
          <eamx-card-title>{{ account().name }}</eamx-card-title>
          <eamx-card-subtitle>{{ account().description }}</eamx-card-subtitle>
        </eamx-card-header>

        <eamx-card-content class="flex flex-col">
          <div class="flex justify-between">
            <span>{{ t('sec-accounts.balance') }}</span>
          </div>
          <div class="flex justify-between">
            <span>{{ t('sec-accounts.status') }}</span>
            <account-status [account]="account()" />
          </div>
        </eamx-card-content>
      </eamx-card>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCard {
  readonly account = input.required<AccountDto>();
}
