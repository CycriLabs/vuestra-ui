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

export const actionSettingsChangeHour = createAction(
  '[Settings] Change Hours',
  props<{ hour: number }>()
);

export const actionReloadSettings = createAction(
  '[Settings] Reload Settings',
  props<{ settings: SettingsState }>()
);
