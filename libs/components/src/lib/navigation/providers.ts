import { InjectionToken, Type } from '@angular/core';
import { Observable } from 'rxjs';
import { NavigationData } from './models';
import { NavigationFacade } from './navigation.facade';
import { NavigationService } from './navigation.service';

export interface NavigationOptions {
  client: Type<NavigationClient>;
}

export const NAVIGATION_CLIENT = new InjectionToken<NavigationClient>(
  '[@vuestra/components/navigation] Navigation Client'
);

export interface NavigationClient {
  fetchNavigationData(): Observable<NavigationData>;
}

export function provideNavigation(options: NavigationOptions) {
  return [
    {
      provide: NAVIGATION_CLIENT,
      useClass: options.client,
    },
    NavigationService,
    NavigationFacade,
  ];
}
