import { AssetClass, AssetSubClass } from './asset-class';

export interface PositionDto {
  securityId: string;
  ticker: string;
  name: string;
  isin?: string;
  assetClass?: AssetClass;
  assetSubClass?: AssetSubClass;
  /** URL of the logo; null if none is known. The image can still be missing. */
  iconUrl?: string | null;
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
