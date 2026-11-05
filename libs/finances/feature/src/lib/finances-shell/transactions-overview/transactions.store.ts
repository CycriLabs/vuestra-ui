import { computed, inject } from '@angular/core';
import {
  composeMixins,
  DateRange,
  Pagination,
} from '@vuestra/core/data-access';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { CategoryDto, TransactionDto } from '@vuestra/finances/api';
import {
  TRANSACTIONS_KEYS,
  TransactionsApiService,
} from '@vuestra/finances/data-access';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';

export class TransactionsStore extends composeMixins(Pagination, DateRange) {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(TransactionsApiService);

  private readonly queryParamTransactionId =
    linkedQueryParam<string>('transaction');
  readonly descriptionFilter = linkedQueryParam<string>('description', {
    defaultValue: '',
  });
  readonly categoryFilter = linkedQueryParam<string[]>('category', {
    parse: value => (value ? value.split(',') : []),
    stringify: (value: string[]) => value.join(','),
  });

  readonly transactions = injectQuery(() => ({
    queryKey: TRANSACTIONS_KEYS.criteria(
      this.startDate(),
      this.endDate(),
      this.descriptionFilter(),
      this.categoryFilter(),
      this.pageSize(),
      this.pageIndex()
    ),
    queryFn: () =>
      lastValueFrom(
        this.service.read({
          $skip: this.offset(),
          $top: this.pageSize(),
          ...this.filterParams(),
        })
      ),
  }));

  readonly totals = injectQuery(() => ({
    queryKey: TRANSACTIONS_KEYS.totals(
      this.startDate(),
      this.endDate(),
      this.descriptionFilter(),
      this.categoryFilter()
    ),
    queryFn: () => lastValueFrom(this.service.readTotals(this.filterParams())),
  }));

  readonly entities = computed(() => this.transactions.data()?.data || []);
  readonly totalCount = computed(
    () => this.transactions.data()?.meta.totalCount || 0
  );
  readonly totalsData = computed(() => this.totals.data() ?? null);
  readonly error = computed(() => this.transactions.error()?.message || null);
  readonly loading = computed(() => this.transactions.isLoading());
  readonly selectedEntity = computed(() => {
    const id = this.queryParamTransactionId();
    return id
      ? this.transactions.data()?.data.find(entity => entity.id === id) || null
      : null;
  });

  private filterParams() {
    return {
      startDate: this.startDate().toISOString().slice(0, -1),
      endDate: this.endDate().toISOString().slice(0, -1),
      category: this.categoryFilter(),
      description: this.descriptionFilter(),
    };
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
      queryKey: TRANSACTIONS_KEYS.all(),
    });
  }

  setCategoryFilter(categories: CategoryDto[]) {
    this.categoryFilter.set(categories.map(c => c.id));
  }

  setDescriptionFilter(description: string) {
    this.descriptionFilter.set(description);
  }
}
