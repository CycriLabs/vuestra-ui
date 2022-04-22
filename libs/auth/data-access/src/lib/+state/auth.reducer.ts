import { AuthTokenDto } from '@eam-js/auth/api';
import { UserDto } from '@eam-js/users/api';
import { createFeature, createReducer, on } from '@ngrx/store';
import {
  setLoggedInUserAction,
  signInFailureAction,
  signInSuccessAction,
} from './auth-api.actions';
import { signInAction } from './auth-page.actions';
import { loadTokenAction, signOutAction } from './auth.action';

export interface State {
  token: AuthTokenDto | null;
  loading: boolean;
  error: any;
  user: UserDto | null;
}

export const initialState: State = {
  token: null,
  loading: false,
  error: null,
  user: null,
};

export const authFeature = createFeature({
  name: 'auth',
  reducer: createReducer<State>(
    initialState,
    on(loadTokenAction, (state, { token }): State => ({ ...state, token })),
    on(
      signInAction,
      (state): State => ({ ...state, error: null, loading: true })
    ),
    on(
      signInSuccessAction,
      (_, { token }): State => ({
        token,
        loading: false,
        error: null,
        user: null,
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
    ),
    on(
      setLoggedInUserAction,
      (state, { user }): State => ({
        ...state,
        user,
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
  selectUser,
} = authFeature;
