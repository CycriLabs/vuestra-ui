import { createFeature, createReducer, on } from '@ngrx/store';
import {
  actionReloadSettings,
  actionSettingsChangeAutoNightMode,
  actionSettingsChangeHour,
  actionSettingsChangeNightTheme,
  actionSettingsChangeTheme,
} from './settings.actions';

export interface SettingsState {
  theme: string;
  autoNightMode: boolean;
  nightTheme: string;
}

export const initialState: SettingsState = {
  theme: '',
  autoNightMode: false,
  nightTheme: '',
};

const feature = createFeature({
  name: 'settings',
  reducer: createReducer(
    initialState,
    on(
      actionReloadSettings,
      (state, action): SettingsState => ({
        ...state,
        ...action.settings,
      })
    ),
    on(
      actionSettingsChangeTheme,
      (state, action): SettingsState => ({
        ...state,
        theme: action.theme,
      })
    ),
    on(
      actionSettingsChangeAutoNightMode,
      (state, action): SettingsState => ({
        ...state,
        autoNightMode: action.autoNightMode,
      })
    ),
    on(
      actionSettingsChangeNightTheme,
      (state, action): SettingsState => ({
        ...state,
        nightTheme: action.nightTheme,
      })
    ),
  ),
});

export const {
  name: settingsStateName,
  reducer: settingsReducer,
  selectSettingsState,
  selectTheme,
  selectNightTheme,
  selectAutoNightMode,
} = feature;
