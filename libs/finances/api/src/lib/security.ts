import { AssetClass, AssetSubClass } from './asset-class';

export interface SecurityDto {
  id: string;
  ticker: string;
  name: string;
  exchangeOperatingMic?: string;
  countryCode?: string;
  currency: string;
  isin?: string;
  assetClass?: AssetClass;
  assetSubClass?: AssetSubClass;
  /** The latest recorded price in the currency of the security. */
  latestPrice?: number;
  /** The day of the latest recorded price, e.g. '2026-10-05'. */
  latestPriceDate?: string;
  creator: string;
  created: string;
  updated: string;
}

export interface CreateSecurityDto {
  ticker: string;
  name: string;
  exchangeOperatingMic?: string | null;
  countryCode?: string | null;
  currency: string;
  isin?: string | null;
  assetClass?: AssetClass | null;
  assetSubClass?: AssetSubClass | null;
}

export interface UpdateSecurityDto {
  name?: string;
  countryCode?: string | null;
  isin?: string | null;
  assetClass?: AssetClass | null;
  assetSubClass?: AssetSubClass | null;
}

export interface SecurityPriceDto {
  securityId: string;
  date: string;
  price: number;
  currency: string;
}

export interface SetSecurityPriceDto {
  date: string;
  price: number;
}

export interface SecurityQueryParams {
  /** Matches ticker, name and ISIN. */
  search?: string;
}

export interface PeriodParams {
  startDate?: string;
  endDate?: string;
}
