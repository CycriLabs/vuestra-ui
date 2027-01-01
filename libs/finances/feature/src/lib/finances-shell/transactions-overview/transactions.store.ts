import { computed, inject, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DateRange } from '@vuestra/components/date-picker';
import {
  dateRangeFilter,
  filterState,
  formatDay,
  multiSelectFilter,
  searchFilter,
} from '@vuestra/components/filter-bar';
import { FilterOption } from '@vuestra/components/filter-chip';
import { composeMixins, Pagination } from '@vuestra/core/data-access';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import { endOfQuarter, startOfQuarter } from '@vuestra/core/time';
import {
  CategoryDto,
  TransactionDto,
  TransactionQueryParams,
} from '@vuestra/finances/api';
import {
  CATEGORIES_KEYS,
  CategoriesApiService,
  TRANSACTIONS_KEYS,
  TransactionsApiService,
} from '@vuestra/finances/data-access';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';

const I18N = 'finances.sec-transactions';
/** Category filter value of the transactions without category. */
export const UNCATEGORIZED = 'uncategorized';

/** The days of the current quarter, shown until other days are picked. */
export function currentQuarter(): DateRange {
  const now = new Date();
  const end = endOfQuarter(now);
  return {
    start: startOfQuarter(now),
    end: new Date(end.getFullYear(), end.getMonth(), end.getDate()),
  };
}

/**
 * The transactions of all accounts, filtered by description, category and
 * the days they were issued, which are the current quarter until others are
 * picked. Filters and page are kept in the query parameters.
 */
export class TransactionsStore extends composeMixins(Pagination) {
  private readonly queryClient = inject(QueryClient);
  private readonly transloco = inject(TranslocoService);
  private readonly service = inject(TransactionsApiService);
  private readonly categoriesService = inject(CategoriesApiService);

  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });
  private readonly queryParamTransactionId =
    linkedQueryParam<string>('transaction');

  private readonly categoriesQuery = injectQuery(() => ({
    queryKey: CATEGORIES_KEYS.all(),
    queryFn: () => lastValueFrom(this.categoriesService.read()),
  }));

  readonly filters = filterState(
    {
      // shown by the page, as it moves through the results
      description: searchFilter({
        label: `${I18N}.search-placeholder`,
        hidden: () => true,
      }),
      category: multiSelectFilter({
        label: `${I18N}.category`,
        options: () => this.categoryOptions(),
        searchable: true,
      }),
      issued: dateRangeFilter({
        label: `${I18N}.issue-date`,
        defaultValue: currentQuarter,
      }),
    },
    { onChange: () => this.pageIndex.set(this.getFirstPage()) }
  );

  /** The request of the filters; the end day is included. */
  private readonly filterParams = computed<TransactionQueryParams>(() => {
    const { description, category, issued } = this.filters.value();
    return {
      description: description || undefined,
      category: category.length > 0 ? [...category] : undefined,
      startDate: issued?.start ? formatDay(issued.start) : undefined,
      endDate: issued?.end ? formatDay(issued.end) : undefined,
    };
  });

  readonly transactions = injectQuery(() => {
    const params = {
      ...this.filterParams(),
      $skip: this.offset(),
      $top: this.pageSize(),
    };
    return {
      queryKey: TRANSACTIONS_KEYS.criteria(params),
      queryFn: () => lastValueFrom(this.service.read(params)),
    };
  });

  readonly totals = injectQuery(() => {
    const params = this.filterParams();
    return {
      queryKey: TRANSACTIONS_KEYS.totals(params),
      queryFn: () => lastValueFrom(this.service.readTotals(params)),
    };
  });

  readonly entities = computed(() => this.transactions.data()?.data || []);
  /**
   * The number of transactions matching the filters, `null` until it is known.
   * It does not depend on the page, so it stays while another page loads.
   */
  readonly totalCount = linkedSignal<
    { filters: string; count: number | undefined },
    number | null
  >({
    source: () => ({
      filters: JSON.stringify(this.filterParams()),
      count: this.transactions.data()?.meta.totalCount,
    }),
    computation: ({ filters, count }, previous) =>
      count ?? (previous?.source.filters === filters ? previous.value : null),
  }).asReadonly();
  readonly totalsData = computed(() => this.totals.data() ?? null);
  readonly totalsLoading = computed(() => this.totals.isLoading());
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
      queryKey: TRANSACTIONS_KEYS.all(),
    });
  }

  /**
   * The categories with their translated names, listed under their parent,
   * after the transactions without category.
   */
  private categoryOptions(): FilterOption<string>[] {
    // translated again when the language changes
    this.lang();
    const categories = this.categoriesQuery.data()?.data ?? [];
    const names = new Map(
      categories.map(category => [category.id, this.categoryName(category)])
    );
    return [
      {
        value: UNCATEGORIZED,
        label: this.transloco.translate(`finances.category.${UNCATEGORIZED}`),
      },
      ...categories
        .map(category => ({
          value: category.id,
          label: names.get(category.id) ?? category.name,
          group: category.parentId ? names.get(category.parentId) : undefined,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    ];
  }

  /** The translation of a default category, the name of others. */
  private categoryName(category: CategoryDto): string {
    const key = `finances.category.${category.name}`;
    const translation = this.transloco.translate(key);
    return translation === key ? category.name : translation;
  }
}
