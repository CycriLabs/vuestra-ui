import { Inject, Injectable, inject } from '@angular/core';
import { CURRENT_DATE_FACTORY, type DateFactory } from '@eam-js/core/time';
import { defined } from '@eam-js/utilities/rxjs';
import {
  Actions,
  ROOT_EFFECTS_INIT,
  createEffect,
  ofType,
} from '@ngrx/effects';
import { concatLatestFrom } from '@ngrx/operators';
import { Store } from '@ngrx/store';
import { map, switchMap, tap } from 'rxjs';
import { LocalStorageService } from '../../local-storage/local-storage.service';
import { ThemeManagerService } from '../../theming';
import { StyleManager } from '../../theming/style-manager.service';
import {
  actionReloadSettings,
  actionSettingsChangeAutoNightMode,
  actionSettingsChangeNightTheme,
  actionSettingsChangeTheme,
  actionToggleRtl,
} from './settings.actions';
import { SettingsState, selectSettingsState } from './settings.reducer';
import { selectEffectiveTheme, selectIsNightHour } from './settings.selectors';

@Injectable()
export class SettingsEffects {
  #actions$ = inject(Actions);

  loadSettings$ = createEffect(() =>
    this.#actions$.pipe(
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
      this.#actions$.pipe(
        ofType(
          actionSettingsChangeAutoNightMode,
          actionSettingsChangeTheme,
          actionSettingsChangeNightTheme,
          actionToggleRtl
        ),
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
      this.#actions$.pipe(
        ofType(actionSettingsChangeTheme, actionReloadSettings),
        concatLatestFrom(() => this.getEffectTheme()),
        tap(([, theme]) => this.themeManagerService.setTheme(theme))
      ),
    { dispatch: false }
  );

  toggleRtl$ = createEffect(
    () =>
      this.#actions$.pipe(
        ofType(actionToggleRtl, actionReloadSettings),
        concatLatestFrom(() => this.store.select(selectSettingsState)),
        tap(([, settings]) => this.styleManager.toggleRtl(settings.rtl))
      ),
    { dispatch: false }
  );

  constructor(
    private readonly store: Store,
    private readonly localStorageService: LocalStorageService,
    private readonly themeManagerService: ThemeManagerService,
    private readonly styleManager: StyleManager,
    @Inject(CURRENT_DATE_FACTORY)
    private readonly currentDateFactory: DateFactory
  ) {}

  private getEffectTheme() {
    const currentHour = this.currentDateFactory().getHours();
    return this.store
      .select(selectIsNightHour(currentHour))
      .pipe(
        switchMap(isNightHour =>
          this.store.select(selectEffectiveTheme(isNightHour))
        )
      );
  }
}
