export const LoanRateTypes = ['FIXED', 'VARIABLE'] as const;

export type LoanRateType = (typeof LoanRateTypes)[number];

export const LoanRateTypeNames: Record<LoanRateType, string> = {
  FIXED: 'Fixed',
  VARIABLE: 'Variable',
};

export const AreaUnits = ['SQUARE_METERS', 'SQUARE_FEET'] as const;

export type AreaUnit = (typeof AreaUnits)[number];

export const AreaUnitNames: Record<AreaUnit, string> = {
  SQUARE_METERS: 'm²',
  SQUARE_FEET: 'sq ft',
};

export const MileageUnits = ['KILOMETERS', 'MILES'] as const;

export type MileageUnit = (typeof MileageUnits)[number];

export const MileageUnitNames: Record<MileageUnit, string> = {
  KILOMETERS: 'km',
  MILES: 'mi',
};

export interface CreditCardDetailsDto {
  availableCredit?: number | null;
  minimumPayment?: number | null;
  apr?: number | null;
  expirationDate?: string | null;
  annualFee?: number | null;
}

export interface LoanDetailsDto {
  rateType?: LoanRateType | null;
  interestRate?: number | null;
  termMonths?: number | null;
  initialBalance?: number | null;
}

export interface PropertyDetailsDto {
  yearBuilt?: number | null;
  areaValue?: number | null;
  areaUnit?: AreaUnit | null;
}

export interface VehicleDetailsDto {
  make?: string | null;
  model?: string | null;
  year?: number | null;
  mileageValue?: number | null;
  mileageUnit?: MileageUnit | null;
}
