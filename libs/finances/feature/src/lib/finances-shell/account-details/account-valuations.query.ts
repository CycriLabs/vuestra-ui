import { inject } from '@angular/core';
import { injectQuery } from '@vuestra/core/http';
import { AccountDto } from '@vuestra/finances/api';
import {
  VALUATIONS_KEYS,
  ValuationsApiService,
} from '@vuestra/finances/data-access';
import { lastValueFrom } from 'rxjs';

/**
 * Valuations of an account, shared by the KPIs and the valuations card of
 * the account page through the query cache.
 */
export function injectAccountValuations(
  account: () => AccountDto | null | undefined
) {
  const service = inject(ValuationsApiService);
  return injectQuery(() => {
    const id = account()?.id ?? '';
    return {
      queryKey: VALUATIONS_KEYS.account(id),
      queryFn: () => lastValueFrom(service.read(id)),
      enabled: !!id,
    };
  });
}
