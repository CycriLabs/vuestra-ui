import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { filter } from 'rxjs';
import { routerSelectors } from './state/router/router.selectors';

@Injectable({ providedIn: 'root' })
export class CoreFacade {
  private readonly store = inject(Store);

  hasRouteParam(param: string) {
    return this.store.select(routerSelectors.selectRouteParam(param));
  }

  selectRouteParams() {
    return this.store.select(routerSelectors.selectRouteParams);
  }

  selectRouteParam(param: string) {
    return this.store
      .select(routerSelectors.selectRouteParam(param))
      .pipe(filter(data => data !== undefined && data !== null));
  }

  selectRouteData() {
    return this.store.select(routerSelectors.selectRouteData);
  }

  selectUrl() {
    return this.store.select(routerSelectors.selectUrl);
  }

  selectTitle() {
    return this.store.select(routerSelectors.selectTitle);
  }
}
