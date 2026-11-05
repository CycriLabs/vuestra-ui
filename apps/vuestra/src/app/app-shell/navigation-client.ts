import { inject, Injector, runInInjectionContext } from '@angular/core';
import {
  NavigationClient,
  NavigationData,
} from '@vuestra/components/navigation';
import { from, Observable, switchMap } from 'rxjs';

export class CustomNavigationClient implements NavigationClient {
  private readonly injector = inject(Injector);

  fetchNavigationData(): Observable<NavigationData> {
    return from(import('./navigation-data')).pipe(
      switchMap(m =>
        runInInjectionContext(this.injector, () => m.createNavigationData())
      )
    );
  }
}
