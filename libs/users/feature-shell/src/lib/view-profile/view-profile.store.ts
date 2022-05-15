import { Injectable } from '@angular/core';
import { AuthFacade } from '@eam-js/auth/data-access';
import { HttpError } from '@eam-js/common/http';
import { CoreFacade } from '@eam-js/core';
import { UserDto } from '@eam-js/users/api';
import { UsersApiService } from '@eam-js/users/data-access';
import { indicate, isNumber } from '@eam-js/utilities/rxjs';
import { ComponentStore, tapResponse } from '@ngrx/component-store';
import { map, switchMap } from 'rxjs/operators';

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
  id$ = this.coreFacade.hasRouteParam('id').pipe(
    switchMap(hasParam =>
      hasParam
        ? this.coreFacade.selectRouteParam('id')
        : this.authFacade.user$.pipe(map(user => user?.id))
    ),
    isNumber()
  );
  user$ = super.select(state => state.entity);
  loading$ = super.select(state => state.loading);

  readonly read$ = super.effect(() =>
    this.id$.pipe(
      switchMap(id =>
        this.usersApiServie.readById(id).pipe(
          indicate(loading => super.patchState({ loading })),
          tapResponse(
            entity => super.patchState({ entity, error: '' }),
            (error: HttpError) => super.patchState({ error: error.message })
          )
        )
      )
    )
  );

  constructor(
    private readonly coreFacade: CoreFacade,
    private readonly authFacade: AuthFacade,
    private readonly usersApiServie: UsersApiService
  ) {
    super(initialState);
  }
}
