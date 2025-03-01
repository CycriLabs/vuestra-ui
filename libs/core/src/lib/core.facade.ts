import { inject, Injectable } from '@angular/core';
import { defined } from '@eam-js/utilities/rxjs';
import { Store } from '@ngrx/store';
import { routerSelectors } from './state/router/router.selectors';

@Injectable({ providedIn: 'root' })
export class CoreFacade {
  #store = inject(Store);

  hasRouteParam(param: string) {
    return this.#store.select(routerSelectors.selectRouteParam(param));
  }

  selectRouteParam(param: string) {
    return this.#store
      .select(routerSelectors.selectRouteParam(param))
      .pipe(defined());
  }

  selectUrl() {
    return this.#store.select(routerSelectors.selectUrl);
  }

  selectTitle() {
    return this.#store.select(routerSelectors.selectTitle);
  }
}
