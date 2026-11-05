import { InjectionToken } from '@angular/core';

export const WINDOW = new InjectionToken<Window>('[@vuestra/core] Window', {
  providedIn: 'root',
  factory: () => window,
});
