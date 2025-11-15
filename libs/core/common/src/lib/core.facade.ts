import { inject, Injectable } from '@angular/core';
import { defined } from '@eam-js/utilities/rxjs';
import { Store } from '@ngrx/store';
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
      .pipe(defined());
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
