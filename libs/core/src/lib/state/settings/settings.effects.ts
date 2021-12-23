import { Injectable } from '@angular/core';
import {
  Actions,
  createEffect,
  ofType,
  ROOT_EFFECTS_INIT,
} from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, tap, withLatestFrom } from 'rxjs/operators';
import { LocalStorageService } from '../../local-storage/local-storage.service';
import { ThemeManagerService } from '../../theme-manager.service';
import {
  actionReloadSettings,
  actionSettingsChangeAutoNightMode,
  actionSettingsChangeTheme,
} from './settings.actions';
import { selectSettingsState } from './settings.reducer';
import { selectEffectiveTheme } from './settings.selectors';
import { SettingsState } from './settings.state';

@Injectable()
export class SettingsEffects {
  loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      map(() =>
        this.localStorageService.getSavedState<SettingsState>('settings')
      ),
      map(settings => actionReloadSettings({ settings }))
    )
  );

  persistSettings$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(actionSettingsChangeAutoNightMode, actionSettingsChangeTheme),
        withLatestFrom(this.store.select(selectSettingsState)),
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
        withLatestFrom(this.store.select(selectEffectiveTheme)),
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
