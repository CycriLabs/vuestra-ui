import { Injectable } from '@angular/core';
import { defined } from '@eam-js/utilities/rxjs';
import {
  Actions,
  concatLatestFrom,
  createEffect,
  ofType,
  ROOT_EFFECTS_INIT,
} from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, tap } from 'rxjs/operators';
import { LocalStorageService } from '../../local-storage/local-storage.service';
import { ThemeManagerService } from '../../theming';
import {
  actionReloadSettings,
  actionSettingsChangeAutoNightMode,
  actionSettingsChangeTheme,
} from './settings.actions';
import { selectSettingsState, SettingsState } from './settings.reducer';
import { selectEffectiveTheme } from './settings.selectors';

@Injectable()
export class SettingsEffects {
  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      map(() =>
        this.localStorageService.getSavedState<SettingsState>('settings')
      ),
      defined(),
      map(settings => actionReloadSettings({ settings }))
    )
  );

  persistSettings$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(actionSettingsChangeAutoNightMode, actionSettingsChangeTheme),
        concatLatestFrom(() => this.store.select(selectSettingsState)),
        tap(([, settings]) =>
          this.localStorageService.setSavedState<SettingsState>(
            settings,
            'settings'
          )
        )
      ),
    { dispatch: false }
  );

  changeTheme$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(actionSettingsChangeTheme, actionReloadSettings),
        concatLatestFrom(() => this.store.select(selectEffectiveTheme)),
        tap(([, theme]) => this.themeManagerService.setTheme(theme))
      ),
    { dispatch: false }
  );

  constructor(
    private readonly actions$: Actions,
    private readonly store: Store,
    private readonly localStorageService: LocalStorageService,
    private readonly themeManagerService: ThemeManagerService
  ) {}
}
