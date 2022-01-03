import { createSelector } from '@ngrx/store';
import { selectAuthState } from './auth.reducer';

export const selectLoggedIn = createSelector(
  selectAuthState,
  state => !!state.token
);
