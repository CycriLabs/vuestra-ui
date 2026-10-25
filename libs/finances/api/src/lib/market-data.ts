import { AssetClass, AssetSubClass } from './asset-class';

/** An instrument found at an external market data provider. */
export interface InstrumentDto {
  /** The provider, e.g. 'yfinance'. */
  provider: string;
  /** The provider symbol, e.g. 'SAP.DE'. */
  symbol: string;
  /** The symbol without exchange suffix, e.g. 'SAP'. */
  ticker: string;
  name: string;
  /** Display name of the exchange, e.g. 'XETRA'. */
  exchangeName?: string;
  exchangeOperatingMic?: string;
  currency?: string;
  /** ISO 3166-1 alpha-2 code. */
  countryCode?: string;
  isin?: string;
  assetClass?: AssetClass;
  assetSubClass?: AssetSubClass;
  /** URL of the logo; null if none is known. The image can still be missing. */
  iconUrl?: string | null;
  sector?: string;
  industry?: string;
  /** The current market price in the currency of the instrument; only in the details. */
  price?: number;
}

export interface InstrumentQueryParams {
  search?: string;
}

/** Valuation and key figures of a security from its market data provider. */
export interface SecurityFundamentalsDto {
  securityId: string;
  provider: string;
  symbol: string;
  currency?: string;
  price?: number;
  marketCap?: number;
  trailingPe?: number;
  forwardPe?: number;
  priceToSales?: number;
  priceToBook?: number;
  pegRatio?: number;
  enterpriseToEbitda?: number;
  /** Fraction, 0.0133 = 1.33 %. */
  dividendYield?: number;
  trailingEps?: number;
  beta?: number;
  fiftyTwoWeekHigh?: number;
  fiftyTwoWeekLow?: number;
  /** Fraction. */
  profitMargin?: number;
  /** Fraction. */
  returnOnEquity?: number;
  sector?: string;
  industry?: string;
  /** ISO instant the figures were retrieved at. */
  retrievedAt: string;
}
