import { InjectionToken } from '@angular/core';

export const WINDOW = new InjectionToken<Window>('[@eam-js/core] Window', {
  providedIn: 'root',
  factory: () => window,
});
