import { computed, inject } from '@angular/core';
import {
  withCallStatus,
  withSyncToRouteQueryParams,
} from '@eam-js/core/data-access';
import { HttpError } from '@eam-js/core/http';
import { InstitutionDto } from '@eam-js/finances/api';
import { InstitutionsApiService } from '@eam-js/finances/data-access';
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

interface ManagementState {
  selectedEntityId: string | null;
}

const initialState: ManagementState = {
  selectedEntityId: null,
};

const selectId: SelectEntityId<InstitutionDto> = entity => entity.id;

export const InstitutionsStore = signalStore(
  withEntities<InstitutionDto>(),
  withState<ManagementState>(initialState),
  withCallStatus({ initialValue: 'loading' }),
  withSyncToRouteQueryParams({
    mappers: [
      {
        queryParamsToState: (query, store) => {
          patchState(store, () => ({
            selectedEntityId: query.institution,
          }));
        },
        stateToQueryParams: store =>
          computed(() => ({ institution: store.selectedEntityId() })),
      },
    ],
  }),
  withComputed(store => ({
    selectedEntity: computed(() =>
      store.selectedEntityId()
        ? store.entityMap()[store.selectedEntityId()!]
        : null
    ),
  })),
  withMethods((store, service = inject(InstitutionsApiService)) => ({
    selectEntity: (entity: InstitutionDto) =>
      patchState(store, state => ({
        selectedEntityId:
          state.selectedEntityId !== entity.id ? entity.id : null,
      })),
    deselectEntity: () => patchState(store, () => ({ selectedEntityId: null })),
    load: rxMethod<{ $top?: number; $skip?: number }>(
      pipe(
        switchMap(({ $skip, $top }) =>
          service.read({ $skip, $top }).pipe(
            indicate(indicator => (indicator ? store.setLoading() : void 0)),
            tapResponse({
              next: entities =>
                patchState(store, setAllEntities(entities.data, { selectId }), {
                  callStatus: 'loaded',
                }),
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
