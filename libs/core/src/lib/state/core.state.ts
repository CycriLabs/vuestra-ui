import { routerReducer, RouterReducerState } from '@ngrx/router-store';
import { ActionReducerMap, createFeatureSelector } from '@ngrx/store';
import { appReducer, AppState } from './app/app.reducer';
import {
  navigationReducer,
  NavigationState,
  selectNavigationState,
} from './navigation/navigation.reducer';
import { RouterStateUrl } from './router/router.state';
import {
  selectSettingsState,
  settingsReducer,
  SettingsState,
} from './settings/settings.reducer';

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

export { selectSettingsState };
export { selectNavigationState };

export const selectRouterState =
  createFeatureSelector<RouterReducerState<RouterStateUrl>>('router');
