import { inject, Injector, runInInjectionContext, Signal } from '@angular/core';
import {
  NavigationClient,
  NavigationData,
} from '@eam-js/components/navigation';

export class CustomNavigationClient implements NavigationClient {
  private readonly injector = inject(Injector);

  async fetchNavigationData(): Promise<Signal<NavigationData>> {
    return import('./navigation-data').then(m =>
      runInInjectionContext(this.injector, () => m.createNavigationData())
    );
  }
}
