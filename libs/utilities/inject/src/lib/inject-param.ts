import { computed, inject, type Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CoreFacade } from '@eam-js/core/common';

export function injectParam<T>(key: string): Signal<T> {
  const coreFacade = inject(CoreFacade);
  const paramsSignal = toSignal(coreFacade.selectRouteParams());
  const dataSignal = toSignal(coreFacade.selectRouteData());

  return computed(() => {
    const params = paramsSignal() ?? {};
    const data = dataSignal?.();
    return key in params ? (params[key] as T) : (data?.[key] as T);
  });
}
