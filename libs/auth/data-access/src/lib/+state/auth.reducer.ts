import { AuthTokenDto } from '@eam-js/auth/api';
import { Action, createReducer, on } from '@ngrx/store';
import { signInFailureAction, signInSuccessAction } from './auth-api.actions';
import { signInAction } from './auth-page.actions';
import { loadTokenAction, signOutAction } from './auth.action';

export const AUTH_FEATURE_KEY = 'auth';

export interface State {
  token: AuthTokenDto | null;
  loading: boolean;
  error: any;
}

export interface AuthPartialState {
  [AUTH_FEATURE_KEY]: State;
}

export const initialState: State = {
  token: null,
  loading: false,
  error: null,
};

const authReducer = createReducer<State>(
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
);

export function reducer(state: State | undefined, action: Action) {
  return authReducer(state, action);
}
