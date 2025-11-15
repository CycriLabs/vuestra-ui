import { Injectable, inject } from '@angular/core';
import { TranslocoService } from '@eam-js/core/i18n';
import { CURRENT_DATE_FACTORY } from '@eam-js/core/time';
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
  actionSettingsChangeLanguage,
  actionSettingsChangeNightTheme,
  actionSettingsChangeTheme,
  actionToggleRtl,
} from './settings.actions';
import { SettingsState, selectSettingsState } from './settings.reducer';
import { selectEffectiveTheme, selectIsNightHour } from './settings.selectors';

@Injectable()
export class SettingsEffects {
  private readonly actions$ = inject(Actions);
  private readonly store = inject(Store);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly themeManagerService = inject(ThemeManagerService);
  private readonly styleManager = inject(StyleManager);
  private readonly transloco = inject(TranslocoService);
  private readonly currentDateFactory = inject(CURRENT_DATE_FACTORY);

  readonly loadSettings$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      map(() =>
        this.localStorageService.getSavedState<SettingsState>('settings')
      ),
      defined(),
      map(settings => actionReloadSettings({ settings }))
    )
  );

  readonly persistSettings$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(
          actionSettingsChangeAutoNightMode,
          actionSettingsChangeTheme,
          actionSettingsChangeNightTheme,
          actionToggleRtl,
          actionSettingsChangeLanguage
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

  readonly changeTheme$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(actionSettingsChangeTheme, actionReloadSettings),
        concatLatestFrom(() => this.getEffectTheme()),
        tap(([, theme]) => this.themeManagerService.setTheme(theme))
      ),
    { dispatch: false }
  );

  readonly toggleRtl$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(actionToggleRtl, actionReloadSettings),
        concatLatestFrom(() => this.store.select(selectSettingsState)),
        tap(([, settings]) => this.styleManager.toggleRtl(settings.rtl))
      ),
    { dispatch: false }
  );

  readonly changeLanguage$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(actionSettingsChangeLanguage, actionReloadSettings),
        concatLatestFrom(() => this.store.select(selectSettingsState)),
        tap(([, settings]) => this.transloco.setActiveLang(settings.language))
      ),
    { dispatch: false }
  );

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
