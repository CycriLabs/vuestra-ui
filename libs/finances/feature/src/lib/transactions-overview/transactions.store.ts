import { HttpParams } from '@angular/common/http';
import { computed, inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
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
  signalStoreFeature,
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

function withDateRangeFilter() {
  return signalStoreFeature(
    withState(() => ({
      range: {
        start: new Date(2025, 0, 1, 0, 0, 0, 0),
        end: new Date(2025, 2, 31, 23, 59, 59, 999),
      },
    })),
    withMethods(store => ({
      setRange: (start: Date, end: Date) =>
        patchState(store, () => ({ range: { start, end } })),
    }))
  );
}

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
  withDateRangeFilter(),
  withSyncToRouteQueryParams({
    mappers: [
      {
        queryParamsToState: (query, store) => {
          patchState(store, () => ({
            selectedTransactionId: query.transaction,
            range: {
              start: new Date(query.startDate),
              end: new Date(query.endDate),
            },
          }));
        },
        stateToQueryParams: store =>
          computed(() => ({
            transaction: store.selectedTransactionId(),
            startDate: store.range().start.toISOString(),
            endDate: store.range().end.toISOString(),
          })),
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
          service
            .read(
              new HttpParams({
                fromObject: {
                  startDate: store.range().start.toISOString().slice(0, -1),
                  endDate: store.range().end.toISOString().slice(0, -1),
                },
              }),
              { $skip, $top }
            )
            .pipe(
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
    onInit: store => {
      toObservable(store.range).subscribe(() => store.load({}));
    },
  })
);
