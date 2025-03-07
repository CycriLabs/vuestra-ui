import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import {
  actionSettingsChangeAutoNightMode,
  actionSettingsChangeLanguage,
  actionSettingsChangeNightTheme,
  actionSettingsChangeTheme,
  actionToggleRtl,
} from './settings.actions';
import { selectSettingsState } from './settings.reducer';

@Injectable({ providedIn: 'root' })
export class SettingsFacade {
  #store = inject(Store);

  settings$ = this.#store.select(selectSettingsState);

  selectTheme(theme: string) {
    this.#store.dispatch(actionSettingsChangeTheme({ theme }));
  }

  selectNightTheme(nightTheme: string) {
    this.#store.dispatch(actionSettingsChangeNightTheme({ nightTheme }));
  }

  setAutoNightMode(autoNightMode: boolean) {
    this.#store.dispatch(actionSettingsChangeAutoNightMode({ autoNightMode }));
  }

  toggleRtl(rtl: boolean) {
    this.#store.dispatch(actionToggleRtl({ rtl }));
  }

  selectLanguage(language: string) {
    this.#store.dispatch(actionSettingsChangeLanguage({ language }));
  }
}
