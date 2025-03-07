import { createAction, props } from '@ngrx/store';
import { SettingsState } from './settings.reducer';

export const actionSettingsChangeTheme = createAction(
  '[Settings] Change Theme',
  props<{ theme: string }>()
);

export const actionSettingsChangeAutoNightMode = createAction(
  '[Settings] Change Auto Night Mode',
  props<{ autoNightMode: boolean }>()
);

export const actionSettingsChangeNightTheme = createAction(
  '[Settings] Change Night Theme',
  props<{ nightTheme: string }>()
);

export const actionToggleRtl = createAction(
  '[Settings] Toggle RTL',
  props<{ rtl: boolean }>()
);

export const actionSettingsChangeLanguage = createAction(
  '[Settings] Change Language',
  props<{ language: string }>()
);

export const actionReloadSettings = createAction(
  '[Settings] Reload Settings',
  props<{ settings: SettingsState }>()
);
