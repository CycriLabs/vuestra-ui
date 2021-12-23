import { createFeature, createReducer, on } from '@ngrx/store';
import {
  actionReloadSettings,
  actionSettingsChangeAutoNightMode,
  actionSettingsChangeHour,
  actionSettingsChangeTheme,
} from './settings.actions';
import { SettingsState, ThemeName } from './settings.state';

export const initialState: SettingsState = {
  theme: ThemeName.LIGHT,
  autoNightMode: false,
  nightTheme: ThemeName.DARK,
  hour: 0,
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
      actionSettingsChangeHour,
      (state, action): SettingsState => ({
        ...state,
        hour: action.hour,
      })
    )
  ),
});

export const {
  name: settingsStateName,
  reducer: settingsReducer,
  selectSettingsState,
  selectTheme,
  selectNightTheme,
  selectAutoNightMode,
  selectHour,
} = feature;
