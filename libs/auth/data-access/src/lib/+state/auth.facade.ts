import { Inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { AuthConfiguration, AUTH_CONFIG } from '../auth-config';
import { SignInData } from '../sign-in-data';
import { signInRedirectAction } from './auth-api.actions';
import { signInAction } from './auth-page.actions';
import { signOutAction } from './auth.action';
import {
  selectError,
  selectLoading,
  selectToken,
  selectUser,
} from './auth.reducer';
import { selectLoggedIn } from './auth.selectors';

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
}
