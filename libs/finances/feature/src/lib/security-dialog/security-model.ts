import { SecurityDto } from '@eam-js/finances/api';
import { DEFAULT_CURRENCY } from '@eam-js/finances/ui';

export interface SecurityDialogData {
  entity?: SecurityDto | null;
  /** Currency of a new security, e.g. the one of the account. */
  currency?: string;
}

export interface SecurityModel {
  ticker: string;
  name: string;
  currency: string;
  isin: string;
  exchangeOperatingMic: string;
  countryCode: string;
  assetClass: string;
  assetSubClass: string;
}

export function toSecurityModel(
  data: SecurityDialogData | null
): SecurityModel {
  const entity = data?.entity;
  return {
    ticker: entity?.ticker ?? '',
    name: entity?.name ?? '',
    currency: entity?.currency ?? data?.currency ?? DEFAULT_CURRENCY,
    isin: entity?.isin ?? '',
    exchangeOperatingMic: entity?.exchangeOperatingMic ?? '',
    countryCode: entity?.countryCode ?? '',
    assetClass: entity?.assetClass ?? '',
    assetSubClass: entity?.assetSubClass ?? '',
  };
}

export function orNull<T extends string>(value: string): T | null {
  return (value.trim() || null) as T | null;
}
