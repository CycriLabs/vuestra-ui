import { InstrumentDto, SecurityDto } from '@eam-js/finances/api';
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

/**
 * Fills in the model with the values known of the instrument; the others are
 * kept.
 */
export function applyInstrument(
  model: SecurityModel,
  instrument: InstrumentDto
): SecurityModel {
  const values: Partial<SecurityModel> = {
    ticker: instrument.ticker,
    name: instrument.name,
    currency: instrument.currency,
    exchangeOperatingMic: instrument.exchangeOperatingMic,
    countryCode: instrument.countryCode,
    isin: instrument.isin,
    assetClass: instrument.assetClass,
    assetSubClass: instrument.assetSubClass,
  };
  const defined = Object.entries(values).filter(([, value]) => !!value);
  return { ...model, ...Object.fromEntries(defined) };
}
