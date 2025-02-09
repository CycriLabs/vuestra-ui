import { computed, inject } from '@angular/core';
import {
  withCallStatus,
  withSyncToRouteQueryParams,
} from '@eam-js/core/data-access';
import { HttpError } from '@eam-js/core/http';
import { MerchantDto } from '@eam-js/finances/api';
import { MerchantsApiService } from '@eam-js/finances/data-access';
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

interface MerchantsManagementState {
  selectedMerchantId: string | null;
}

const initialState: MerchantsManagementState = {
  selectedMerchantId: null,
};

const selectId: SelectEntityId<MerchantDto> = merchant => merchant.id;

export const MerchantsStore = signalStore(
  withEntities<MerchantDto>(),
  withState<MerchantsManagementState>(initialState),
  withCallStatus({ initialValue: 'loading' }),
  withSyncToRouteQueryParams({
    mappers: [
      {
        queryParamsToState: (query, store) => {
          patchState(store, () => ({
            selectedMerchantId: query.merchant,
          }));
        },
        stateToQueryParams: store =>
          computed(() => ({ merchant: store.selectedMerchantId() })),
      },
    ],
  }),
  withComputed(store => ({
    selectedMerchant: computed(() =>
      store.selectedMerchantId()
        ? store.entityMap()[store.selectedMerchantId()!]
        : null
    ),
  })),
  withMethods((store, service = inject(MerchantsApiService)) => ({
    selectMerchant: (merchant: MerchantDto) =>
      patchState(store, state => ({
        selectedMerchantId:
          state.selectedMerchantId !== merchant.id ? merchant.id : null,
      })),
    deselectMerchant: () =>
      patchState(store, () => ({ selectedMerchantId: null })),
    load: rxMethod<{ $top?: number; $skip?: number }>(
      pipe(
        switchMap(({ $skip, $top }) =>
          service.read({ $skip, $top }).pipe(
            indicate(indicator => (indicator ? store.setLoading() : void 0)),
            tapResponse({
              next: merchants =>
                patchState(
                  store,
                  setAllEntities(merchants.data, { selectId }),
                  {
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
