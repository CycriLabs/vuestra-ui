import { inject, Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  private readonly authService = inject(AuthService);

  canActivate(): boolean {
    const canActivate = this.authService.canActivateProtectedRoutes();
    if (!canActivate) {
      this.authService.runInitialLoginSequence(true);
    }
    return canActivate;
  }
}
