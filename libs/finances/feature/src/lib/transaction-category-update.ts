import { computed, inject } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import {
  ACCOUNT_TRANSACTIONS_KEYS,
  AccountTransactionsApiService,
  BUDGETS_KEYS,
  CATEGORIES_KEYS,
  CategoriesApiService,
  REPORTS_KEYS,
  TRANSACTIONS_KEYS,
} from '@vuestra/finances/data-access';
import { TransactionCategoryChange } from '@vuestra/finances/ui';
import { lastValueFrom } from 'rxjs';

/**
 * Changes the category of transactions in a transaction list: the categories
 * to pick from, the transaction being saved and the update itself. Afterwards
 * transactions, reports and budgets are reloaded, as they depend on the
 * category.
 */
export function injectTransactionCategoryUpdate() {
  const queryClient = inject(QueryClient);
  const toastService = inject(ToastService);
  const transloco = inject(TranslocoService);
  const categoriesService = inject(CategoriesApiService);
  const service = inject(AccountTransactionsApiService);

  const categoriesQuery = injectQuery(() => ({
    queryKey: CATEGORIES_KEYS.all(),
    queryFn: () => lastValueFrom(categoriesService.read()),
  }));

  const mutation = injectMutation(() => ({
    mutationFn: ({ transaction, category }: TransactionCategoryChange) =>
      lastValueFrom(
        service.update(
          transaction.accountId,
          transaction.id,
          createPayload(
            category ? { categoryId: category.id } : { clearCategory: true }
          )
        )
      ),
    onSuccess: () =>
      Promise.all(
        [
          TRANSACTIONS_KEYS.all(),
          ACCOUNT_TRANSACTIONS_KEYS.all(),
          REPORTS_KEYS.all(),
          BUDGETS_KEYS.all(),
        ].map(queryKey => queryClient.invalidateQueries({ queryKey }))
      ),
    onError: (error: ApiError) =>
      toastService.error({
        title: transloco.translate('finances.errors.update-transaction'),
        message: error.message,
      }),
  }));

  return {
    categories: computed(() => categoriesQuery.data()?.data ?? []),
    /** ID of the transaction whose category is being saved. */
    updatingId: computed(() =>
      mutation.isPending() ? mutation.variables()?.transaction.id : null
    ),
    update: (change: TransactionCategoryChange) => mutation.mutate(change),
  };
}
