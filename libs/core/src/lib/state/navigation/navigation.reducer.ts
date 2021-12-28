import { createFeature, createReducer, on } from '@ngrx/store';
import {
  actionNavigationToggle,
  actionReloadNavigation,
} from './navigation.actions';

export interface NavigationState {
  showSidenav: boolean;
}

export const initialState: NavigationState = {
  showSidenav: true,
};

const navigationFeature = createFeature({
  name: 'navigation',
  reducer: createReducer(
    initialState,
    on(
      actionReloadNavigation,
      (state, action): NavigationState => ({
        ...state,
        ...action.navigation,
      })
    ),
    on(
      actionNavigationToggle,
      (state): NavigationState => ({
        showSidenav: !state.showSidenav,
      })
    )
  ),
});

export const {
  name: navigationStateName,
  reducer: navigationReducer,
  selectNavigationState,
  selectShowSidenav,
} = navigationFeature;
