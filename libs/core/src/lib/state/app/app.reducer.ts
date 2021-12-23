import { createFeature, createReducer, on } from '@ngrx/store';
import { actionSetViewTitle } from './app.actions';

export interface AppState {
  viewTitle: string;
}

export const initialState: AppState = {
  viewTitle: '',
};

const appFeature = createFeature({
  name: 'app',
  reducer: createReducer(
    initialState,
    on(
      actionSetViewTitle,
      (state, { viewTitle }): AppState => ({ ...state, viewTitle })
    )
  ),
});

export const {
  name: appStateName,
  reducer: appReducer,
  selectAppState,
  selectViewTitle,
} = appFeature;
