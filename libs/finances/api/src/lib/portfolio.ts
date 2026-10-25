import { AssetClass, AssetSubClass } from './asset-class';

export interface PositionDto {
  securityId: string;
  ticker: string;
  name: string;
  isin?: string;
  assetClass?: AssetClass;
  assetSubClass?: AssetSubClass;
  /**
   * Whether the logo is served by the public icon endpoint: true if stored, false
   * if there is none, null if not looked up yet (the endpoint looks it up).
   */
  hasIcon?: boolean | null;
  qty: number;
  price: number;
  priceCurrency: string;
  marketValue: number;
  costBasis: number;
  averageCost: number;
  unrealizedGain: number;
  /** Null if the cost basis is zero. */
  unrealizedGainPercent: number | null;
  realizedGain: number;
  dividends: number;
  /** Share of the holdings value; null if the holdings have no value. */
  allocation: number | null;
}

export interface PortfolioDto {
  accountId: string;
  date: string;
  currency: string;
  cashBalance: number;
  holdingsValue: number;
  totalValue: number;
  costBasis: number;
  unrealizedGain: number;
  realizedGain: number;
  dividendIncome: number;
  positions: PositionDto[];
}
