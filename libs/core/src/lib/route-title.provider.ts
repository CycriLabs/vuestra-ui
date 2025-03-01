import { inject, InjectionToken, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { CoreFacade } from './core.facade';

export const ROUTE_TITLE = new InjectionToken<Signal<string>>('Route title', {
  factory: () => {
    return toSignal(
      inject(CoreFacade)
        .selectTitle()
        .pipe(map(title => title ?? '')),
      { initialValue: '' }
    );
  },
});
