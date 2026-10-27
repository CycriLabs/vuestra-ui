import { inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';

/** The active locale (e.g. `de-DE`), updated when it changes. */
export function injectLocale(): Signal<string> {
  const localeService = inject(TranslocoLocaleService);
  return toSignal(localeService.localeChanges$, {
    initialValue: localeService.getLocale(),
  });
}
