import { HttpParams } from '@angular/common/http';
import { computed, inject } from '@angular/core';
import {
  withCallStatus,
  withDateRangeFilter,
  withPagination,
  withSyncToRouteQueryParams,
} from '@eam-js/core/data-access';
import { HttpError } from '@eam-js/core/http';
import { TransactionDto } from '@eam-js/finances/api';
import { AccountTransactionsApiService } from '@eam-js/finances/data-access';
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
  updateEntity,
  withEntities,
} from '@ngrx/signals/entities';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { pipe, switchMap } from 'rxjs';
import { AccountsStore } from '../accounts.store';

interface Criteria {
  accountId: string;
  startDate: string;
  endDate: string;
  $top: number;
  $skip: number;
}

interface State {
  totalCount: number;
  selectedTransactionId: string | null;
}

const initialState: State = {
  totalCount: 0,
  selectedTransactionId: null,
};

const selectId: SelectEntityId<TransactionDto> = transaction => transaction.id;

export const AccountDetailsStore = signalStore(
  withEntities<TransactionDto>(),
  withState<State>(initialState),
  withCallStatus({ initialValue: 'loading' }),
  withDateRangeFilter(),
  withPagination(),
  withSyncToRouteQueryParams({
    mappers: [
      {
        queryParamsToState: (query, store) => {
          patchState(store, () => ({
            selectedTransactionId: query.transaction,
          }));

          if (query.startDate && query.endDate) {
            patchState(store, () => ({
              range: {
                start: new Date(query.startDate),
                end: new Date(query.endDate),
              },
            }));
          }

          if (query.pageIndex && query.pageSize) {
            patchState(store, () => ({
              pageIndex: +query.pageIndex,
              pageSize: +query.pageSize,
            }));
          }
        },
        stateToQueryParams: store =>
          computed(() => ({
            transaction: store.selectedTransactionId(),
            startDate: store.range().start.toISOString(),
            endDate: store.range().end.toISOString(),
            pageIndex: store.pageIndex(),
            pageSize: store.pageSize(),
          })),
      },
    ],
  }),
  withComputed((store, accountsStore = inject(AccountsStore)) => ({
    selectedTransaction: computed(() =>
      store.selectedTransactionId()
        ? store.entityMap()[store.selectedTransactionId()!]
        : null
    ),
    criteria: computed(() => ({
      accountId: accountsStore.selectedEntityId(),
      startDate: store.range().start.toISOString().slice(0, -1),
      endDate: store.range().end.toISOString().slice(0, -1),
      $top: store.pageSize(),
      $skip: store.pageIndex() * store.pageSize(),
    })),
  })),
  withMethods((store, service = inject(AccountTransactionsApiService)) => ({
    selectTransaction: (transaction: TransactionDto) =>
      patchState(store, state => ({
        selectedTransactionId:
          state.selectedTransactionId !== transaction.id
            ? transaction.id
            : null,
      })),
    deselectTransaction: () =>
      patchState(store, () => ({ selectedTransactionId: null })),
    updateTransaction: (transaction: TransactionDto) =>
      patchState(
        store,
        updateEntity({ id: transaction.id, changes: transaction })
      ),
    load: rxMethod<Criteria>(
      pipe(
        switchMap(({ accountId, $skip, $top }) =>
          service
            .read(
              accountId,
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
    onInit: store => store.load(store.criteria),
  })
);
