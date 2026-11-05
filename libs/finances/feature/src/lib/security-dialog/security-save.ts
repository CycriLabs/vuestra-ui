import { createPayload } from '@vuestra/backend/api';
import { ApiError } from '@vuestra/core/http';
import { format } from '@vuestra/core/time';
import { SecurityDto } from '@vuestra/finances/api';
import { SecuritiesApiService } from '@vuestra/finances/data-access';
import { lastValueFrom } from 'rxjs';
import { orNull, PRICE_DATE_FORMAT, SecurityModel } from './security-model';

export interface SavedSecurity {
  security: SecurityDto;
  /** Why the price of a new security couldn't be recorded, if so. */
  priceError?: string;
}

/**
 * Updates the security, or creates it and records its price of today if
 * given. The security stays created if its price can't be recorded.
 */
export async function saveSecurity(
  service: SecuritiesApiService,
  model: SecurityModel,
  entity?: SecurityDto | null
): Promise<SavedSecurity> {
  const details = {
    name: model.name.trim(),
    isin: orNull(model.isin.toUpperCase()),
    countryCode: orNull(model.countryCode.toUpperCase()),
    assetClass: orNull<NonNullable<SecurityDto['assetClass']>>(
      model.assetClass ?? ''
    ),
    assetSubClass: orNull<NonNullable<SecurityDto['assetSubClass']>>(
      model.assetSubClass ?? ''
    ),
  };
  if (entity) {
    await lastValueFrom(service.update(entity.id, createPayload(details)));
    return { security: { ...entity, ...details } as SecurityDto };
  }
  const security = await lastValueFrom(
    service.create(
      createPayload({
        ...details,
        ticker: model.ticker.trim().toUpperCase(),
        currency: model.currency,
        exchangeOperatingMic: orNull(model.exchangeOperatingMic.toUpperCase()),
      })
    )
  );
  const price = model.price;
  if (!price) {
    return { security };
  }
  const date = format(new Date(), PRICE_DATE_FORMAT);
  try {
    await lastValueFrom(
      service.setPrice(security.id, createPayload({ date, price }))
    );
    return {
      security: { ...security, latestPrice: price, latestPriceDate: date },
    };
  } catch (err: unknown) {
    return { security, priceError: (err as ApiError).message };
  }
}
