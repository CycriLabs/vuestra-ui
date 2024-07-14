import { inject } from '@angular/core';
import { TransactionDto } from '@eam-js/finances/api';
import { TransactionsApiService } from '@eam-js/finances/data-access';
import { tapResponse } from '@ngrx/operators';
import {
  patchState,
  signalStore,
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
}

const initialState: TransactionsOverviewState = {
  totalCount: 0,
};

const selectId: SelectEntityId<TransactionDto> = transaction =>
  transaction.created;

export const TransactionsStore = signalStore(
  withEntities<TransactionDto>(),
  withState<TransactionsOverviewState>(initialState),
  withMethods((store, service = inject(TransactionsApiService)) => ({
    load: rxMethod<void>(
      pipe(
        switchMap(() =>
          service.read({}).pipe(
            tapResponse({
              next: transactions => {
                patchState(
                  store,
                  setAllEntities(transactions.data, { selectId })
                );
                patchState(store, () => ({
                  totalCount: transactions.meta.totalCount,
                }));
              },
              error: ({ error }) => console.error(error),
            })
          )
        )
      )
    ),
  })),
  withHooks({
    onInit: store => {
      store.load();
      console.log('calld');
    },
  })
);
