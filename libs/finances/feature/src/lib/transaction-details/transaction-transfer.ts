import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Tag } from '@vuestra/components/tag';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { AccountDto, TransactionDto } from '@vuestra/finances/api';
import {
  TRANSFERS_KEYS,
  TransfersApiService,
} from '@vuestra/finances/data-access';
import {
  AccountAvatar,
  TransactionAmountComponent,
} from '@vuestra/finances/ui';
import { lastValueFrom } from 'rxjs';

/**
 * The other side of the transfer a transaction belongs to: its account and
 * amount, or a hint if that account is not shared with the user. Empty for
 * transactions without a transfer.
 */
@Component({
  selector: 'transaction-transfer',
  imports: [
    AccountAvatar,
    ApiErrorBox,
    RouterLink,
    Tag,
    TransactionAmountComponent,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-transfers'">
      @if (query.isError()) {
        <vx-api-error-box [query]="query" />
      } @else if (otherSide(); as side) {
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium">
              {{ t(side.outgoing ? 'transfer-to' : 'transfer-from') }}
            </span>
            @if (side.pending) {
              <vx-tag>{{ t('suggested') }}</vx-tag>
            }
          </div>
          @if (side.transaction; as transaction) {
            <div class="flex items-center gap-2 text-sm">
              @if (side.account; as account) {
                <account-avatar size="s" [account]="account" />
                <a
                  class="min-w-0 truncate font-medium hover:underline"
                  [routerLink]="['/finances', 'accounts', account.id]"
                >
                  {{ account.name }}
                </a>
              }
              <transaction-amount
                class="ml-auto shrink-0"
                [currency]="transaction.currency"
                [transaction]="transaction"
              />
            </div>
          } @else {
            <span class="text-muted-foreground text-sm">
              {{ t('not-shared') }}
            </span>
          }
        </div>
      }
    </ng-container>
  `,
})
export class TransactionTransfer {
  readonly accounts = input.required<AccountDto[]>();
  readonly transaction = input.required<TransactionDto>();

  private readonly service = inject(TransfersApiService);

  protected readonly query = injectQuery(() => {
    const params = { transactionId: this.transaction().id };
    return {
      queryKey: TRANSFERS_KEYS.criteria(params),
      queryFn: () => lastValueFrom(this.service.read(params)),
      // a transfer always changes the kind of its transactions
      enabled: this.transaction().kind !== 'STANDARD',
    };
  });

  protected readonly otherSide = computed(() => {
    const transfer = this.query.data()?.data[0];
    if (!transfer) {
      return null;
    }
    const { outflowTransaction, inflowTransaction, status } = transfer;
    const outgoing = outflowTransaction?.id === this.transaction().id;
    const transaction = outgoing ? inflowTransaction : outflowTransaction;
    return {
      outgoing,
      pending: status === 'PENDING',
      transaction,
      account: this.accounts().find(({ id }) => id === transaction?.accountId),
    };
  });
}
