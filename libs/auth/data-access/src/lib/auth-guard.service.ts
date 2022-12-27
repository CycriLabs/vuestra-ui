import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { map, Observable, take } from 'rxjs';
import { AuthFacade } from './auth.facade';

@Injectable({ providedIn: 'root' })
export class AuthGuardService implements CanActivate {
  constructor(private readonly authFacade: AuthFacade) {}

  canActivate(): Observable<boolean> {
    return this.authFacade.loggedIn$.pipe(
      map(loggedIn => {
        if (!loggedIn) {
          this.authFacade.goToSignIn();
          return false;
        }
        return true;
      }),
      take(1)
    );
  }
}
