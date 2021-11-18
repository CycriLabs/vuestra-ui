import { createFeatureSelector, createSelector } from '@ngrx/store';
import { AUTH_FEATURE_KEY, State } from './auth.reducer';

const selectAuthState = createFeatureSelector<State>(AUTH_FEATURE_KEY);
const selectLoggedIn = createSelector(selectAuthState, state => !!state.token);
const selectToken = createSelector(selectAuthState, state => state.token);
const selectLoading = createSelector(selectAuthState, state => state.loading);
const selectError = createSelector(selectAuthState, state => state.error);

export const authQuery = {
  selectLoggedIn,
  selectToken,
  selectLoading,
  selectError,
};
