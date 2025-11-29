import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { AccountDto } from '@eam-js/finances/api';
import { AccountStatus } from '../account-status';

@Component({
  selector: 'account-card',
  imports: [RouterLink, MatCardModule, TranslocoDirective, AccountStatus],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <mat-card
        appearance="outlined"
        class="w-full cursor-pointer"
        [routerLink]="['/finances', 'accounts', account().id]"
      >
        <mat-card-header>
          <mat-card-title>{{ account().name }}</mat-card-title>
          <mat-card-subtitle>{{ account().description }}</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content class="flex flex-col">
          <div class="flex justify-between">
            <span>{{ t('sec-accounts.balance') }}</span>
          </div>
          <div class="flex justify-between">
            <span>{{ t('sec-accounts.status') }}</span>
            <account-status [account]="account()" />
          </div>
        </mat-card-content>
      </mat-card>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCard {
  readonly account = input.required<AccountDto>();
}
