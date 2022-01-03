import { InjectionToken } from '@angular/core';

export interface AuthConfiguration {
  /** Key of auth context in Local Storage */
  storageKey: string;
  /** Specifies whether to store the token in Local Storage */
  keepToken: boolean;
  /** Route name of sign in view */
  signInRoute: string;
}

export const defaultConfig: AuthConfiguration = {
  storageKey: 'AUTH_CONTEXT',
  keepToken: true,
  signInRoute: '/auth/sign-in',
};

export const AUTH_CONFIG = new InjectionToken<AuthConfiguration>(
  '[@eam-js/auth/data-access] Configuration',
  { providedIn: 'root', factory: () => defaultConfig }
);
