import { Route } from '@angular/router';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-empty-interface
export interface RouteData {
  description?: string;
}

export interface DataRoute extends Route {
  data?: RouteData;
}

export declare type DataRoutes = DataRoute[];
