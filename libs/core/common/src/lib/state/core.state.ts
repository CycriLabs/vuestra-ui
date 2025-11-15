import { routerReducer, RouterReducerState } from '@ngrx/router-store';
import { ActionReducerMap, createFeatureSelector } from '@ngrx/store';
import { RouterStateUrl } from './router/router.state';
import {
  selectSettingsState,
  settingsReducer,
  SettingsState,
} from './settings/settings.reducer';

export interface State {
  settings: SettingsState;
  router: RouterReducerState<RouterStateUrl>;
}

export const reducers: ActionReducerMap<State> = {
  settings: settingsReducer,
  router: routerReducer,
};

export { selectSettingsState };

export const selectRouterState =
  createFeatureSelector<RouterReducerState<RouterStateUrl>>('router');
