import { AuthTokenDto } from '@eam-js/auth/api';
import { createFeature, createReducer, on } from '@ngrx/store';
import { signInFailureAction, signInSuccessAction } from './auth-api.actions';
import { signInAction } from './auth-page.actions';
import { loadTokenAction, signOutAction } from './auth.action';

export interface State {
  token: AuthTokenDto | null;
  loading: boolean;
  error: any;
}

export const initialState: State = {
  token: null,
  loading: false,
  error: null,
};

export const authFeature = createFeature({
  name: 'auth',
  reducer: createReducer<State>(
    initialState,
    on(loadTokenAction, (state, { token }): State => ({ ...state, token })),
    on(signInAction, (state): State => ({ ...state, loading: true })),
    on(
      signInSuccessAction,
      (_, { token }): State => ({
        token,
        loading: false,
        error: null,
      })
    ),
    on(
      signInFailureAction,
      (state, { error }): State => ({
        ...state,
        loading: false,
        error,
      })
    ),
    on(
      signOutAction,
      (state): State => ({
        ...state,
        token: null,
      })
    )
  ),
});

export const {
  name: authStateName,
  reducer: authReducer,
  selectAuthState,
  selectToken,
  selectLoading,
  selectError,
} = authFeature;
