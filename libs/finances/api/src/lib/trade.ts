export const TradeTypes = ['BUY', 'SELL', 'DIVIDEND'] as const;

export type TradeType = (typeof TradeTypes)[number];

export const TradeTypeNames: Record<TradeType, string> = {
  BUY: 'Buy',
  SELL: 'Sell',
  DIVIDEND: 'Dividend',
};

export interface TradeDto {
  id: string;
  accountId: string;
  securityId: string;
  ticker: string;
  isin?: string;
  /**
   * Whether the logo is served by the public icon endpoint: true if stored, false
   * if there is none, null if not looked up yet (the endpoint looks it up).
   */
  hasIcon?: boolean | null;
  type: TradeType;
  date: string;
  qty: number;
  price: number;
  value: number;
  fee?: number;
  amount: number;
  currency: string;
  name?: string;
  notes?: string;
  creator: string;
  created: string;
  updated: string;
}

export interface CreateTradeDto {
  securityId: string;
  type: TradeType;
  date: string;
  /** For dividends: the held quantity. */
  qty: number;
  /** For dividends: the dividend per unit. */
  price: number;
  fee?: number | null;
  notes?: string | null;
  tagIds?: string[];
}
