import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { BadgeComponent } from '@eam-js/components/badge';
import { AccountDto } from '@eam-js/finances/api';
import { TranslocoDirective } from '@jsverse/transloco';
import { AccountStatusPipe } from '../account-status/account-status.pipe';

@Component({
  imports: [
    RouterLink,
    MatCardModule,
    TranslocoDirective,
    BadgeComponent,
    AccountStatusPipe,
  ],
  selector: 'account-card',
  template: `<ng-container *transloco="let t; prefix: 'finances'">
    <mat-card
      class="w-100 cursor-pointer"
      appearance="outlined"
      [routerLink]="['/finances', 'accounts', account().id]"
    >
      <mat-card-header>
        <mat-card-title>{{ account().name }}</mat-card-title>
        <mat-card-subtitle>{{ account().description }}</mat-card-subtitle>
      </mat-card-header>
      <mat-card-content class="d-flex flex-column">
        <div class="d-flex justify-content-between">
          <span>{{ t('sec-accounts.balance') }}</span>
        </div>
        <div class="d-flex justify-content-between">
          <span>{{ t('sec-accounts.status') }}</span>
          <span>
            <eamx-badge type="success" pill="true" outline="true" />
            {{ account().status | accountStatus }}
          </span>
        </div>
      </mat-card-content>
    </mat-card>
  </ng-container>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountCard {
  readonly account = input.required<AccountDto>();
}
