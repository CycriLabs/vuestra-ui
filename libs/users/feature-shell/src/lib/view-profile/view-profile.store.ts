import { inject, Injectable } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { CoreFacade } from '@eam-js/core';
import { AuthService } from '@eam-js/core/auth';
import { HttpError } from '@eam-js/core/http';
import { UserDto } from '@eam-js/users/api';
import { UsersApiService } from '@eam-js/users/data-access';
import { indicate, isNumber } from '@eam-js/utilities/rxjs';
import { ComponentStore } from '@ngrx/component-store';
import { tapResponse } from '@ngrx/operators';
import { map, switchMap } from 'rxjs';

interface State {
  entity: UserDto | null;
  loaded: boolean;
  loading: boolean;
  error: string;
}

const initialState: State = {
  entity: null,
  loaded: false,
  loading: false,
  error: '',
};

@Injectable()
export class ViewProfileStore extends ComponentStore<State> {
  readonly #authService = inject(AuthService);
  readonly #coreFacade = inject(CoreFacade);
  readonly usersApiService = inject(UsersApiService);

  id$ = this.#coreFacade.hasRouteParam('id').pipe(
    switchMap(hasParam =>
      hasParam
        ? this.#coreFacade.selectRouteParam('id')
        : toObservable(this.#authService.user).pipe(map(user => user?.id))
    ),
    isNumber()
  );
  user$ = super.select(state => state.entity);
  loading$ = super.select(state => state.loading);

  readonly read$ = super.effect(() =>
    this.id$.pipe(
      switchMap(id =>
        this.usersApiService.readById(id).pipe(
          indicate(loading => super.patchState({ loading })),
          tapResponse(
            entity => super.patchState({ entity, error: '' }),
            (error: HttpError) => super.patchState({ error: error.message })
          )
        )
      )
    )
  );

  constructor() {
    super(initialState);
  }
}
