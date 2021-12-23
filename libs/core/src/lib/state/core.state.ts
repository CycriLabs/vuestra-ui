import { routerReducer, RouterReducerState } from '@ngrx/router-store';
import { ActionReducerMap, createFeatureSelector } from '@ngrx/store';
import { appReducer, AppState, appStateName } from './app/app.reducer';
import { navigationReducer } from './navigation/navigation.reducer';
import { NavigationState } from './navigation/navigation.state';
import { RouterStateUrl } from './router/router.state';
import {
  settingsReducer,
  settingsStateName,
} from './settings/settings.reducer';
import { SettingsState } from './settings/settings.state';

export interface State {
  app: AppState;
  settings: SettingsState;
  navigation: NavigationState;
  router: RouterReducerState<RouterStateUrl>;
}

export const reducers: ActionReducerMap<State> = {
  app: appReducer,
  settings: settingsReducer,
  navigation: navigationReducer,
  router: routerReducer,
};

export const selectAppState = createFeatureSelector<AppState>(appStateName);

export const selectSettingsState =
  createFeatureSelector<SettingsState>(settingsStateName);

export const selectNavigationState =
  createFeatureSelector<NavigationState>('navigation');

export const selectRouterState =
  createFeatureSelector<RouterReducerState<RouterStateUrl>>('router');
