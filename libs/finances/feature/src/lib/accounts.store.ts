import { computed, inject } from '@angular/core';
import { withCallStatus, withRouteParams } from '@eam-js/core/data-access';
import { HttpError } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import { AccountDto, UpdateAccountDto } from '@eam-js/finances/api';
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
  updateEntity,
  withEntities,
} from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { exhaustMap, pipe, switchMap } from 'rxjs';
import { PATH_PARAM_ACCOUNT_ID } from './routes';

const selectId: SelectEntityId<AccountDto> = account => account.id;
const entity = type<AccountDto>();
const collection = 'accounts';

export const AccountsStore = signalStore(
  withEntities({ entity }),
  withCallStatus({ initialValue: 'loading', collection }),
  withRouteParams(params => ({
    selectedEntityId: params[PATH_PARAM_ACCOUNT_ID],
  })),
  withComputed(store => ({
    accounts: computed(() => store.entities()),
    selectedAccount: computed(() =>
      store.selectedEntityId()
        ? store.entityMap()[store.selectedEntityId()]
        : null
    ),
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
              next: accounts =>
                patchState(store, setAllEntities(accounts.data, { selectId }), {
                  accountsCallStatus: 'loaded',
                }),
              error: (error: HttpError) =>
                store.setAccountsError(error.message),
            })
          )
        )
      )
    ),
    updateStatus: rxMethod<{ id: string; payload: UpdateAccountDto }>(
      pipe(
        exhaustMap(({ id, payload }) =>
          service.update(id, createPayload(payload)).pipe(
            indicate(indicator =>
              indicator ? store.setAccountsLoading() : void 0
            ),
            tapResponse({
              next: () =>
                patchState(
                  store,
                  updateEntity({ id, changes: { status: payload.status } })
                ),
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
