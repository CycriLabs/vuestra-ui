import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { SignInData } from '../sign-in-data';
import { signInRedirectAction } from './auth-api.actions';
import { signInAction } from './auth-page.actions';
import { signOutAction } from './auth.action';
import { authQuery } from './auth.selectors';

@Injectable()
export class AuthFacade {
  loggedIn$ = this.store.select(authQuery.selectLoggedIn);
  loading$ = this.store.select(authQuery.selectLoading);
  error$ = this.store.select(authQuery.selectError);
  tokenContext$ = this.store.select(authQuery.selectToken);

  constructor(private readonly store: Store) {}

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
