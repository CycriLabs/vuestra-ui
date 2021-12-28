import { createFeature, createReducer, on } from '@ngrx/store';
import { ThemeName } from '../../theming';
import {
  actionReloadSettings,
  actionSettingsChangeAutoNightMode,
  actionSettingsChangeHour,
  actionSettingsChangeTheme,
} from './settings.actions';

export interface SettingsState {
  theme: string;
  nightTheme: string;
  autoNightMode: boolean;
  hour: number;
}

export const initialState: SettingsState = {
  theme: ThemeName.light,
  autoNightMode: false,
  nightTheme: ThemeName.dark,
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
