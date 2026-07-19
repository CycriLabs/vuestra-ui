import { inject, InjectionToken, Signal } from '@angular/core';
import { AppTitleStrategy } from './app-title-strategy';

export const ROUTE_TITLE = new InjectionToken<Signal<string>>(
  '[@eam-js/core] Route title',
  {
    factory: () => inject(AppTitleStrategy).routeTitle,
  }
);
