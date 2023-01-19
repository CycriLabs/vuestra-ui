import { Injectable } from '@angular/core';
import { defined } from '@eam-js/utilities/rxjs';
import { Store } from '@ngrx/store';
import { routerSelectors } from './state/router/router.selectors';

@Injectable({ providedIn: 'root' })
export class CoreFacade {
  constructor(private store: Store) {}

  hasRouteParam(param: string) {
    return this.store.select(routerSelectors.selectRouteParam(param));
  }

  selectRouteParam(param: string) {
    return this.store
      .select(routerSelectors.selectRouteParam(param))
      .pipe(defined());
  }
}
