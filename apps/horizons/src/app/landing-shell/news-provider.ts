import { InjectionToken, signal } from '@angular/core';

export const NEWS_ACTIVE = new InjectionToken(
  '[@vuestra/horizons] News Active',
  {
    providedIn: 'root',
    factory: () => signal(true),
  }
);
