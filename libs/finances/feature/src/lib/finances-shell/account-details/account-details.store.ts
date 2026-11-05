import { HttpParams } from '@angular/common/http';
import { computed, inject } from '@angular/core';
import {
  composeMixins,
  DateRange,
  Pagination,
} from '@vuestra/core/data-access';
import { injectQuery, QueryClient } from '@vuestra/core/http';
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
          new HttpParams({
            fromObject: {
              startDate: this.startDate().toISOString().slice(0, -1),
              endDate: this.endDate().toISOString().slice(0, -1),
            },
          }),
          { $skip: this.offset(), $top: this.pageSize() }
        )
      ),
    enabled: !!this.accountsStore.selectedEntityId(),
  }));

  readonly entities = computed(() => this.transactions.data()?.data || []);
  readonly totalCount = computed(
    () => this.transactions.data()?.meta.totalCount || 0
  );
  readonly error = computed(() => this.transactions.error()?.message || null);
  readonly loading = computed(() => this.transactions.isLoading());
  readonly selectedEntity = computed(() => {
    const id = this.queryParamTransactionId();
    return id
      ? this.transactions.data()?.data.find(entity => entity.id === id) || null
      : null;
  });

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
