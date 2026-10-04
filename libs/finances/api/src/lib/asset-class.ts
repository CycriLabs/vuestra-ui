export const AssetClasses = [
  'COMMODITY',
  'EQUITY',
  'FIXED_INCOME',
  'LIQUIDITY',
  'REAL_ESTATE',
] as const;

export type AssetClass = (typeof AssetClasses)[number];

export const AssetClassNames: Record<AssetClass, string> = {
  COMMODITY: 'Commodity',
  EQUITY: 'Equity',
  FIXED_INCOME: 'Fixed income',
  LIQUIDITY: 'Liquidity',
  REAL_ESTATE: 'Real estate',
};

export const AssetSubClasses = [
  'BOND',
  'CASH',
  'COMMODITY',
  'CRYPTOCURRENCY',
  'ETF',
  'MUTUAL_FUND',
  'PRECIOUS_METAL',
  'PRIVATE_EQUITY',
  'STOCK',
] as const;

export type AssetSubClass = (typeof AssetSubClasses)[number];

export const AssetSubClassNames: Record<AssetSubClass, string> = {
  BOND: 'Bond',
  CASH: 'Cash',
  COMMODITY: 'Commodity',
  CRYPTOCURRENCY: 'Cryptocurrency',
  ETF: 'ETF',
  MUTUAL_FUND: 'Mutual fund',
  PRECIOUS_METAL: 'Precious metal',
  PRIVATE_EQUITY: 'Private equity',
  STOCK: 'Stock',
};
