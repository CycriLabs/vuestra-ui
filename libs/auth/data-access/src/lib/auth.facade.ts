import { Inject, Injectable } from '@angular/core';
import { SignInData } from '@eam-js/auth/api';
import { UserDto } from '@eam-js/users/api';
import { Store } from '@ngrx/store';
import {
  selectError,
  selectLoading,
  selectLoggedIn,
  selectToken,
  selectUser,
  signInAction,
  signInRedirectAction,
  signOutAction,
} from './+state';
import { setLoggedInUserAction } from './+state/auth-api.actions';
import { AuthConfiguration, AUTH_CONFIG } from './auth-config';

@Injectable()
export class AuthFacade {
  loggedIn$ = this.store.select(selectLoggedIn);
  loading$ = this.store.select(selectLoading);
  error$ = this.store.select(selectError);
  tokenContext$ = this.store.select(selectToken);
  user$ = this.store.select(selectUser);

  constructor(
    private readonly store: Store,
    @Inject(AUTH_CONFIG) readonly authConfig: AuthConfiguration
  ) {}

  signIn(signInData: SignInData) {
    this.store.dispatch(signInAction({ signInData }));
  }

  goToSignIn() {
    this.store.dispatch(signInRedirectAction());
  }

  signOut() {
    this.store.dispatch(signOutAction());
  }

  updateUser(user: UserDto) {
    this.store.dispatch(setLoggedInUserAction({ user }));
  }
}
