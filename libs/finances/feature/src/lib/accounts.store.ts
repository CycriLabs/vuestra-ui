import { computed, inject } from '@angular/core';
import { AccountDto } from '@eam-js/finances/api';
import { AccountsApiService } from '@eam-js/finances/data-access';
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

interface OverviewState {
  search: string;
}

const initialState: OverviewState = {
  search: '',
};

const selectId: SelectEntityId<AccountDto> = account => account.id;

export const AccountsStore = signalStore(
  withEntities<AccountDto>(),
  withState<OverviewState>(initialState),
  withComputed(({ entities, search }) => ({
    accounts: computed(() =>
      entities().filter(account =>
        search()
          ? account.name
              .toLocaleLowerCase()
              .includes(search().toLocaleLowerCase())
          : true
      )
    ),
  })),
  withMethods((store, service = inject(AccountsApiService)) => ({
    load: rxMethod<void>(
      pipe(
        switchMap(() =>
          service.read({}).pipe(
            tapResponse({
              next: accounts =>
                patchState(store, setAllEntities(accounts.data, { selectId })),
              error: error => console.log(error),
            })
          )
        )
      )
    ),
    updateSearch: (search: string) => patchState(store, () => ({ search })),
  })),
  withHooks({ onInit: store => store.load() })
);
