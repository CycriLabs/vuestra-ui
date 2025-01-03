import { computed, inject } from '@angular/core';
import {
  withCallStatus,
  withSyncToRouteQueryParams,
} from '@eam-js/core/data-access';
import { HttpError } from '@eam-js/core/http';
import { CategoryDto } from '@eam-js/finances/api';
import { CategoriesApiService } from '@eam-js/finances/data-access';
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

interface CategoriesManagementState {
  selectedCategoryId: string | null;
}

const initialState: CategoriesManagementState = {
  selectedCategoryId: null,
};

const selectId: SelectEntityId<CategoryDto> = category => category.id;

export const CategoriesStore = signalStore(
  withEntities<CategoryDto>(),
  withState<CategoriesManagementState>(initialState),
  withCallStatus({ initialValue: 'loading' }),
  withSyncToRouteQueryParams({
    mappers: [
      {
        queryParamsToState: (query, store) => {
          patchState(store, () => ({
            selectedCategoryId: query.category,
          }));
        },
        stateToQueryParams: store =>
          computed(() => ({ category: store.selectedCategoryId() })),
      },
    ],
  }),
  withComputed(store => ({
    selectedTransaction: computed(() =>
      store.selectedCategoryId()
        ? store.entityMap()[store.selectedCategoryId()!]
        : null
    ),
  })),
  withMethods((store, service = inject(CategoriesApiService)) => ({
    selectCategory: (category: CategoryDto) =>
      patchState(store, state => ({
        selectedCategoryId:
          state.selectedCategoryId !== category.id ? category.id : null,
      })),
    deselectTransaction: () =>
      patchState(store, () => ({ selectedCategoryId: null })),
    load: rxMethod<{ $top?: number; $skip?: number }>(
      pipe(
        switchMap(({ $skip, $top }) =>
          service.read({ $skip, $top }).pipe(
            indicate(indicator => (indicator ? store.setLoading() : void 0)),
            tapResponse({
              next: categories =>
                patchState(
                  store,
                  setAllEntities(categories.data, { selectId }),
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
