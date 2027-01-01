import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Guard of public pages: if one is the first page of a tab, a user who is
 * signed in in another tab is signed in here as well. It never asks for the
 * login and always opens the page.
 */
export const checkSession: CanActivateFn = async () => {
  if (!inject(Router).navigated) {
    await inject(AuthService).checkSession();
  }
  return true;
};
