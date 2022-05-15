import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import {
  actionSettingsChangeAutoNightMode,
  actionSettingsChangeNightTheme,
  actionSettingsChangeTheme,
} from './settings.actions';
import { selectSettingsState } from './settings.reducer';

@Injectable({ providedIn: 'root' })
export class SettingsFacade {
  settings$ = this.store.select(selectSettingsState);

  constructor(private store: Store) {}

  selectTheme(theme: string) {
    this.store.dispatch(actionSettingsChangeTheme({ theme }));
  }

  selectNightTheme(nightTheme: string) {
    this.store.dispatch(actionSettingsChangeNightTheme({ nightTheme }));
  }

  setAutoNightMode(autoNightMode: boolean) {
    this.store.dispatch(actionSettingsChangeAutoNightMode({ autoNightMode }));
  }
}
