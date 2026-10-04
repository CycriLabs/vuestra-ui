import { AssetClass, AssetSubClass } from './asset-class';

export interface PositionDto {
  securityId: string;
  ticker: string;
  name: string;
  isin?: string;
  assetClass?: AssetClass;
  assetSubClass?: AssetSubClass;
  qty: number;
  price: number;
  priceCurrency: string;
  marketValue: number;
  costBasis: number;
  averageCost: number;
  unrealizedGain: number;
  unrealizedGainPercent: number;
  realizedGain: number;
  dividends: number;
  allocation: number;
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
