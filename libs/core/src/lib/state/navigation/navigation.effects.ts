import { Injectable } from '@angular/core';
import { defined } from '@eam-js/utilities/rxjs';
import {
  Actions,
  createEffect,
  ofType,
  ROOT_EFFECTS_INIT,
} from '@ngrx/effects';
import { concatLatestFrom } from '@ngrx/operators';
import { Store } from '@ngrx/store';
import { map, tap } from 'rxjs';
import { LocalStorageService } from '../../local-storage/local-storage.service';
import { selectNavigationState } from '../core.state';
import {
  actionNavigationToggle,
  actionReloadNavigation,
} from './navigation.actions';
import { NavigationState } from './navigation.reducer';

@Injectable()
export class NavigationEffects {
  loadNavigation$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      map(() =>
        this.localStorageService.getSavedState<NavigationState>('navigation')
      ),
      defined(),
      map(navigation => actionReloadNavigation({ navigation }))
    )
  );

  persistNavigation$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(actionNavigationToggle),
        concatLatestFrom(() => this.store.select(selectNavigationState)),
        tap(([, navigation]) =>
          this.localStorageService.setSavedState<NavigationState>(
            navigation,
            'navigation'
          )
        )
      ),
    { dispatch: false }
  );

  constructor(
    private readonly store: Store,
    private readonly actions$: Actions,
    private readonly localStorageService: LocalStorageService
  ) {}
}
