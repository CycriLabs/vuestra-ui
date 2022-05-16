import { Inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthTokenDto } from '@eam-js/auth/api';
import { LocalStorageService } from '@eam-js/core';
import { defined } from '@eam-js/utilities/rxjs';
import { Actions, createEffect, ofType, OnInitEffects } from '@ngrx/effects';
import { of } from 'rxjs';
import {
  catchError,
  exhaustMap,
  filter,
  map,
  switchMap,
  tap,
} from 'rxjs/operators';
import { AuthApiService } from '../auth-api.service';
import { AuthConfiguration, AUTH_CONFIG } from '../auth-config';
import {
  setLoggedInUserAction,
  signInFailureAction,
  signInRedirectAction,
  signInSuccessAction,
} from './auth-api.actions';
import { signInAction } from './auth-page.actions';
import {
  authEffectsInitAction,
  loadTokenAction,
  signOutAction,
} from './auth.action';

@Injectable()
export class AuthEffects implements OnInitEffects {
  init$ = createEffect(() =>
    this.actions$.pipe(
      ofType(authEffectsInitAction),
      map(() =>
        this.localStorage.getSavedState<AuthTokenDto>(this.storageKey, true)
      ),
      defined(),
      map(token => loadTokenAction({ token }))
    )
  );

  signIn$ = createEffect(() =>
    this.actions$.pipe(
      ofType(signInAction),
      map(action => action.signInData),
      exhaustMap(({ username, password, keepToken }) =>
        this.authService.signIn({ username, password }).pipe(
          map(token => signInSuccessAction({ token, keepToken })),
          catchError((error: Error) =>
            of(signInFailureAction({ error: error.message }))
          )
        )
      )
    )
  );

  loadUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadTokenAction, signInSuccessAction),
      filter(({ token }) => !!token),
      switchMap(() =>
        this.authService.readUser().pipe(
          map(user => setLoggedInUserAction({ user })),
          catchError((error: Error) =>
            of(signInFailureAction({ error: error.message }))
          )
        )
      )
    )
  );

  clearUser$ = createEffect(() =>
    this.actions$.pipe(
      ofType(signOutAction),
      map(() => setLoggedInUserAction({ user: null }))
    )
  );

  persistToken$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(signInSuccessAction),
        filter(action => action.keepToken),
        tap(action =>
          this.localStorage.setSavedState<AuthTokenDto>(
            action.token,
            this.storageKey,
            true
          )
        )
      ),
    { dispatch: false }
  );

  signInSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(signInSuccessAction),
        tap(() => this.router.navigate(['/']))
      ),
    { dispatch: false }
  );

  signOut$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(signOutAction),
        tap(() => this.localStorage.removeSavedState(this.storageKey))
      ),
    { dispatch: false }
  );

  signInRedirect$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(signInRedirectAction, signOutAction),
        tap(() => this.router.navigate([this.authConfig.signInRoute]))
      ),
    { dispatch: false }
  );

  constructor(
    private readonly actions$: Actions,
    private readonly router: Router,
    private readonly authService: AuthApiService,
    private readonly localStorage: LocalStorageService,
    @Inject(AUTH_CONFIG) private readonly authConfig: AuthConfiguration
  ) {}

  ngrxOnInitEffects() {
    return authEffectsInitAction();
  }

  get storageKey(): string {
    return this.authConfig.storageKey;
  }
}
