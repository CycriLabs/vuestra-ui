import { InjectionToken } from '@angular/core';

export type DateFactory = () => Date;

export const CURRENT_DATE_FACTORY = new InjectionToken<DateFactory>(
  '[@eam-js/core/time] Current Date Factory',
  {
    providedIn: 'root',
    factory: () => () => new Date(),
  }
);
