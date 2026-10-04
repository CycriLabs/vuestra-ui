export const AccountClassifications = ['ASSET', 'LIABILITY'] as const;

export type AccountClassification = (typeof AccountClassifications)[number];

export const AccountClassificationNames: Record<AccountClassification, string> =
  {
    ASSET: 'Asset',
    LIABILITY: 'Liability',
  };
