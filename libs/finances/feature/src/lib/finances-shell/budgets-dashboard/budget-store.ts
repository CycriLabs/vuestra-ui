import { computed, inject, Injectable } from '@angular/core';
import { injectQuery, QueryClient } from '@vuestra/core/http';
import { format, parse } from '@vuestra/core/time';
import { BudgetDto } from '@vuestra/finances/api';
import { BUDGETS_KEYS, BudgetsApiService } from '@vuestra/finances/data-access';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';

const MONTH_FORMAT = 'yyyy-MM';

@Injectable()
export class BudgetStore {
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(BudgetsApiService);

  readonly budgetDate = linkedQueryParam<Date>('month', {
    parse: value =>
      value ? parse(value, MONTH_FORMAT, new Date()) : new Date(),
    stringify: (value: Date) => format(value, MONTH_FORMAT),
  });

  /** Month of the budget, formatted as `YYYY-MM`. */
  readonly month = computed(() => format(this.budgetDate(), MONTH_FORMAT));

  readonly budgetQuery = injectQuery(() => ({
    queryKey: BUDGETS_KEYS.month(this.month()),
    queryFn: () => lastValueFrom(this.service.readOne(this.month())),
    placeholderData: (previous: BudgetDto | undefined) => previous,
  }));

  readonly suggestionsQuery = injectQuery(() => ({
    queryKey: BUDGETS_KEYS.suggestions(this.month()),
    queryFn: () => lastValueFrom(this.service.readSuggestions(this.month())),
  }));

  readonly budget = computed(() => this.budgetQuery.data() ?? null);
  readonly suggestions = computed(() => this.suggestionsQuery.data() ?? null);
  readonly loading = computed(() => this.budgetQuery.isLoading());
  readonly error = computed(() => this.budgetQuery.error()?.message || null);

  updateDate(date: Date) {
    this.budgetDate.set(date);
  }

  reload() {
    this.queryClient.invalidateQueries({ queryKey: BUDGETS_KEYS.all() });
  }
}
