export const InstitutionTypes = [
  'DEPOSITORY',
  'CONTRACTUAL',
  'INVESTMENT',
] as const;

export type InstitutionType = (typeof InstitutionTypes)[number];

export const InstitutionTypeNames: Record<InstitutionType, string> = {
  DEPOSITORY: 'Depository',
  CONTRACTUAL: 'Contractual',
  INVESTMENT: 'Investment',
};
