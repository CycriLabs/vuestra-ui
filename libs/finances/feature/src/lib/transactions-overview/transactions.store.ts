import { computed, inject } from '@angular/core';
import {
  withCallStatus,
  withSyncToRouteQueryParams,
} from '@eam-js/core/data-access';
import { HttpError } from '@eam-js/core/http';
import { TransactionDto } from '@eam-js/finances/api';
import { TransactionsApiService } from '@eam-js/finances/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStore,
  withComputed,
  withHooks,
  withMethods,
  withState,
} from '@ngrx/signals';
import {
  SelectEntityId,
  setAllEntities,
  withEntities,
} from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap } from 'rxjs';

interface TransactionsOverviewState {
  totalCount: number;
  selectedTransactionId: string | null;
}

const initialState: TransactionsOverviewState = {
  totalCount: 0,
  selectedTransactionId: null,
};

const selectId: SelectEntityId<TransactionDto> = transaction => transaction.id;

export const TransactionsStore = signalStore(
  withEntities<TransactionDto>(),
  withState<TransactionsOverviewState>(initialState),
  withCallStatus({ initialValue: 'loading' }),
  withSyncToRouteQueryParams({
    mappers: [
      {
        queryParamsToState: (query, store) => {
          patchState(store, () => ({
            selectedTransactionId: query.transaction,
          }));
        },
        stateToQueryParams: store =>
          computed(() => ({ transaction: store.selectedTransactionId() })),
      },
    ],
  }),
  withComputed(store => ({
    selectedTransaction: computed(() =>
      store.selectedTransactionId()
        ? store.entityMap()[store.selectedTransactionId()!]
        : null
    ),
  })),
  withMethods((store, service = inject(TransactionsApiService)) => ({
    selectTransaction: (transaction: TransactionDto) =>
      patchState(store, state => ({
        selectedTransactionId:
          state.selectedTransactionId !== transaction.id
            ? transaction.id
            : null,
      })),
    deselectTransaction: () =>
      patchState(store, () => ({ selectedTransactionId: null })),
    load: rxMethod<{ $top?: number; $skip?: number }>(
      pipe(
        switchMap(({ $skip, $top }) =>
          service.read({ $skip, $top }).pipe(
            indicate(indicator => (indicator ? store.setLoading() : void 0)),
            tapResponse({
              next: transactions =>
                patchState(
                  store,
                  setAllEntities(transactions.data, { selectId }),
                  {
                    totalCount: transactions.meta.totalCount,
                    callStatus: 'loaded',
                  }
                ),
              error: (error: HttpError) => store.setError(error.message),
            })
          )
        )
      )
    ),
  })),
  withHooks({
    onInit: store => store.load({}),
  })
);
