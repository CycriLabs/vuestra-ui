import { inject } from '@angular/core';
import { QueryClient } from '@vuestra/core/http';
import {
  ACCOUNT_TRANSACTIONS_KEYS,
  ACCOUNTS_KEYS,
  BUDGETS_KEYS,
  REPORTS_KEYS,
  TRANSACTIONS_KEYS,
} from '@vuestra/finances/data-access';

/**
 * Reloads the transactions with their receipts and everything calculated from
 * them. Also works after the component that injected it is destroyed, e.g. a
 * dialog that was cancelled during an upload.
 */
export function injectTransactionsReload(): () => void {
  const queryClient = inject(QueryClient);

  return () => {
    for (const queryKey of [
      ACCOUNT_TRANSACTIONS_KEYS.all(),
      TRANSACTIONS_KEYS.all(),
      ACCOUNTS_KEYS.all(),
      REPORTS_KEYS.all(),
      BUDGETS_KEYS.all(),
    ]) {
      queryClient.invalidateQueries({ queryKey });
    }
  };
}
