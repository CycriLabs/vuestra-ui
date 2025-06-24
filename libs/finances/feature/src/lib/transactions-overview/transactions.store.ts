import { HttpParams } from '@angular/common/http';
import { computed, inject } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { injectQuery, QueryClient } from '@eam-js/core/http';
import { endOfQuarter, startOfQuarter } from '@eam-js/core/time';
import { TransactionDto } from '@eam-js/finances/api';
import {
  TRANSACTIONS_KEYS,
  TransactionsApiService,
} from '@eam-js/finances/data-access';
import { linkedQueryParam } from '@eam-js/utilities/inject';
import { lastValueFrom } from 'rxjs';

export class TransactionsStore {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(TransactionsApiService);

  private readonly queryParamTransactionId = linkedQueryParam<string | null>(
    'transaction'
  );
  readonly startDate = linkedQueryParam<Date>('startDate', {
    parse: x => (x ? new Date(x) : startOfQuarter(new Date())),
    stringify: x => x.toISOString(),
  });
  readonly endDate = linkedQueryParam<Date>('endDate', {
    parse: x => (x ? new Date(x) : endOfQuarter(new Date())),
    stringify: x => x.toISOString(),
  });
  readonly pageSize = linkedQueryParam<number>('pageSize', {
    parse: x => (x ? Number(x) : 10),
  });
  readonly pageIndex = linkedQueryParam<number>('pageIndex', {
    parse: x => (x ? Number(x) : 0),
  });

  readonly transactions = injectQuery(() => ({
    queryKey: TRANSACTIONS_KEYS.criteria(
      this.startDate(),
      this.endDate(),
      this.pageSize(),
      this.pageIndex()
    ),
    queryFn: () =>
      lastValueFrom(
        this.service.read(
          new HttpParams({
            fromObject: {
              startDate: this.startDate().toISOString().slice(0, -1),
              endDate: this.endDate().toISOString().slice(0, -1),
            },
          }),
          { $skip: this.pageIndex() * this.pageSize(), $top: this.pageSize() }
        )
      ),
  }));

  readonly entities = computed(() => this.transactions.data()?.data || []);
  readonly totalCount = computed(
    () => this.transactions.data()?.meta.totalCount || 0
  );
  readonly error = computed(() => this.transactions.error()?.message || null);
  readonly selectedEntity = computed(() => {
    const id = this.queryParamTransactionId();
    return id
      ? this.transactions.data()?.data.find(entity => entity.id === id) || null
      : null;
  });

  selectEntity(entity: TransactionDto) {
    this.queryParamTransactionId.set(entity.id);
  }

  deselectEntity() {
    this.queryParamTransactionId.set(null);
  }

  setRange(start: Date, end: Date) {
    this.startDate.set(start);
    this.endDate.set(end);
  }

  setPage($event: PageEvent) {
    this.pageSize.set($event.pageSize);
    this.pageIndex.set($event.pageIndex);
  }

  reload() {
    this.queryClient.invalidateQueries({
      queryKey: TRANSACTIONS_KEYS.all(),
    });
  }
}
