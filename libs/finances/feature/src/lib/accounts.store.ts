import { computed, inject } from '@angular/core';
import { withCallStatus } from '@eam-js/core/data-access';
import { HttpError } from '@eam-js/core/http';
import { AccountDto } from '@eam-js/finances/api';
import { AccountsApiService } from '@eam-js/finances/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStore,
  type,
  withComputed,
  withHooks,
  withMethods,
} from '@ngrx/signals';
import {
  SelectEntityId,
  setAllEntities,
  withEntities,
} from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap } from 'rxjs';

const selectId: SelectEntityId<AccountDto> = account => account.id;
const entity = type<AccountDto>();
const collection = 'accounts';

export const AccountsStore = signalStore(
  withEntities({ entity }),
  withCallStatus({ initialValue: 'loading', collection }),
  withComputed(({ entities }) => ({
    accounts: computed(() => entities()),
  })),
  withMethods((store, service = inject(AccountsApiService)) => ({
    load: rxMethod<void>(
      pipe(
        switchMap(() =>
          service.read({}).pipe(
            indicate(indicator =>
              indicator ? store.setAccountsLoading() : void 0
            ),
            tapResponse({
              next: accounts => {
                patchState(store, setAllEntities(accounts.data, { selectId }));
                store.setAccountsLoaded();
                store.setAccountsError(null);
              },
              error: (error: HttpError) =>
                store.setAccountsError(error.message),
            })
          )
        )
      )
    ),
  })),
  withHooks({
    onInit: store => store.load(),
    onDestroy: store => store.load.destroy(),
  })
);
