import { inject, Injectable } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable()
export class AuthGuard {
  readonly #authService = inject(AuthService);

  canActivate(): Observable<boolean> {
    return toObservable(this.#authService.canActivateProtectedRoutes);
  }
}
