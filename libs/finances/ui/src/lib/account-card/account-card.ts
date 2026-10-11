import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardImports } from '@eam-js/components/card';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { AccountDto } from '@eam-js/finances/api';
import { AccountStatus } from '../account-status';

@Component({
  selector: 'account-card',
  imports: [RouterLink, CardImports, TranslocoDirective, AccountStatus],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <vx-card
        appearance="outlined"
        class="w-full cursor-pointer"
        [routerLink]="['/finances', 'accounts', account().id]"
      >
        <vx-card-header>
          <vx-card-title>{{ account().name }}</vx-card-title>
          <vx-card-subtitle>{{ account().description }}</vx-card-subtitle>
        </vx-card-header>

        <vx-card-content class="flex flex-col">
          <div class="flex justify-between">
            <span>{{ t('sec-accounts.balance') }}</span>
          </div>
          <div class="flex justify-between">
            <span>{{ t('sec-accounts.status') }}</span>
            <account-status [account]="account()" />
          </div>
        </vx-card-content>
      </vx-card>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCard {
  readonly account = input.required<AccountDto>();
}
