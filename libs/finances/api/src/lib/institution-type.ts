export enum InstitutionType {
  DEPOSITORY = 'DEPOSITORY',
  CONTRACTUAL = 'CONTRACTUAL',
  INVESTMENT = 'INVESTMENT',
}

export const InstitutionTypeNames = {
  [InstitutionType.DEPOSITORY]: 'Depository',
  [InstitutionType.CONTRACTUAL]: 'Contractual',
  [InstitutionType.INVESTMENT]: 'Investment',
};
