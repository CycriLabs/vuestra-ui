import { computed, inject, linkedSignal } from '@angular/core';
import {
  composeMixins,
  DateRange,
  Pagination,
} from '@vuestra/core/data-access';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { format } from '@vuestra/core/time';
import { TransactionDto } from '@vuestra/finances/api';
import {
  ACCOUNT_TRANSACTIONS_KEYS,
  AccountTransactionsApiService,
} from '@vuestra/finances/data-access';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';
import { AccountsStore } from '../../accounts.store';

export class AccountDetailsStore extends composeMixins(Pagination, DateRange) {
  private readonly queryClient = inject(QueryClient);
  private readonly accountsStore = inject(AccountsStore);
  private readonly service = inject(AccountTransactionsApiService);

  private readonly queryParamTransactionId = linkedQueryParam<string | null>(
    'transaction'
  );

  readonly transactions = injectQuery(() => ({
    queryKey: ACCOUNT_TRANSACTIONS_KEYS.criteria(
      this.accountsStore.selectedEntityId()!,
      this.startDate(),
      this.endDate(),
      this.pageSize(),
      this.pageIndex()
    ),
    queryFn: () =>
      lastValueFrom(
        this.service.read(
          this.accountsStore.selectedEntityId()!,
          {
            startDate: format(this.startDate(), 'yyyy-MM-dd'),
            endDate: format(this.endDate(), 'yyyy-MM-dd'),
          },
          { $skip: this.offset(), $top: this.pageSize() }
        )
      ),
    enabled: !!this.accountsStore.selectedEntityId(),
  }));

  readonly entities = computed(() => this.transactions.data()?.data || []);
  /**
   * The number of transactions of the account in the range, `null` until it is
   * known. It does not depend on the page, so it stays while another page loads.
   */
  readonly totalCount = linkedSignal<
    { filters: string; count: number | undefined },
    number | null
  >({
    source: () => ({
      filters: JSON.stringify({
        accountId: this.accountsStore.selectedEntityId(),
        ...this.range(),
      }),
      count: this.transactions.data()?.meta.totalCount,
    }),
    computation: ({ filters, count }, previous) =>
      count ?? (previous?.source.filters === filters ? previous.value : null),
  }).asReadonly();
  readonly error = computed(() => this.transactions.error()?.message || null);
  readonly loading = computed(() => this.transactions.isLoading());
  readonly selectedEntity = computed(() => {
    const id = this.queryParamTransactionId();
    return id
      ? this.transactions.data()?.data.find(entity => entity.id === id) || null
      : null;
  });

  /** The current page may not exist in the new range. */
  override onDateRangeChange() {
    this.pageIndex.set(this.getFirstPage());
  }

  selectEntity(entity: TransactionDto) {
    this.queryParamTransactionId.update(current =>
      current !== entity.id ? entity.id : null
    );
  }

  deselectEntity() {
    this.queryParamTransactionId.set(null);
  }

  reload() {
    this.queryClient.invalidateQueries({
      queryKey: ACCOUNT_TRANSACTIONS_KEYS.all(),
    });
  }
}
