import { createSelector } from '@ngrx/store';
import { selectAppState } from '../core.state';

const selectViewTitle = createSelector(
  selectAppState,
  state => state.viewTitle
);

export const appQuery = {
  selectViewTitle,
};
