import { inject } from '@angular/core';
import { includesPermission } from '@vuestra/access/api';
import { DataLoader } from '@vuestra/components/collection-select';
import { AccountDto } from '@vuestra/finances/api';
import { AccountsApiService } from '@vuestra/finances/data-access';
import { map, of } from 'rxjs';

/**
 * Loads the accounts whose data the user may change, for a
 * `vx-collection-select`. The backend cannot filter by permission, so all
 * accounts are loaded at once and filtered here: pages would get gaps.
 */
export function injectWritableAccountLoader(): DataLoader<AccountDto> {
  const service = inject(AccountsApiService);

  return ({ $skip, filter, $sort }) => {
    const search = String(filter?.[0]?.value ?? '')
      .trim()
      .toLowerCase();
    return $skip
      ? of({ data: [], meta: { count: 0, filterCount: 0, totalCount: 0 } })
      : service.read({ $sort }).pipe(
          map(accounts => ({
            ...accounts,
            data: accounts.data.filter(
              account =>
                includesPermission(account.myPermission, 'WRITE') &&
                account.name.toLowerCase().includes(search)
            ),
          }))
        );
  };
}
