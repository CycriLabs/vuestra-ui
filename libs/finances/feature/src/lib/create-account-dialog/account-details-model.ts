import { min, schema } from '@angular/forms/signals';
import {
  AccountDto,
  AccountType,
  AreaUnit,
  CreditCardDetailsDto,
  InstitutionDto,
  LoanDetailsDto,
  LoanRateType,
  MileageUnit,
  PropertyDetailsDto,
  VehicleDetailsDto,
} from '@vuestra/finances/api';
import { DEFAULT_CURRENCY } from '@vuestra/finances/ui';

export interface CreditCardModel {
  availableCredit: number | null;
  minimumPayment: number | null;
  apr: number | null;
  /** Formatted as `YYYY-MM`, as used by month inputs. */
  expirationMonth: string;
  annualFee: number | null;
}

export interface LoanModel {
  rateType: LoanRateType | null;
  interestRate: number | null;
  termMonths: number | null;
  initialBalance: number | null;
}

export interface PropertyModel {
  yearBuilt: number | null;
  areaValue: number | null;
  areaUnit: AreaUnit;
}

export interface VehicleModel {
  make: string;
  model: string;
  year: number | null;
  mileageValue: number | null;
  mileageUnit: MileageUnit;
}

export interface AccountModel {
  type: AccountType | null;
  name: string;
  description: string;
  currency: string;
  subtype: string;
  institution: InstitutionDto | null;
  initialBalance: number | null;
  creditCard: CreditCardModel;
  loan: LoanModel;
  property: PropertyModel;
  vehicle: VehicleModel;
}

export function toAccountModel(account: AccountDto | null): AccountModel {
  const { creditCard, loan, property, vehicle } = account ?? {};

  return {
    type: account?.type ?? null,
    name: account?.name ?? '',
    description: account?.description ?? '',
    currency: account?.currency ?? DEFAULT_CURRENCY,
    subtype: account?.subtype ?? '',
    institution: account?.institution ?? null,
    initialBalance: null,
    creditCard: {
      availableCredit: creditCard?.availableCredit ?? null,
      minimumPayment: creditCard?.minimumPayment ?? null,
      apr: creditCard?.apr ?? null,
      expirationMonth: creditCard?.expirationDate?.slice(0, 7) ?? '',
      annualFee: creditCard?.annualFee ?? null,
    },
    loan: {
      rateType: loan?.rateType ?? null,
      interestRate: loan?.interestRate ?? null,
      termMonths: loan?.termMonths ?? null,
      initialBalance: loan?.initialBalance ?? null,
    },
    property: {
      yearBuilt: property?.yearBuilt ?? null,
      areaValue: property?.areaValue ?? null,
      areaUnit: property?.areaUnit ?? 'SQUARE_METERS',
    },
    vehicle: {
      make: vehicle?.make ?? '',
      model: vehicle?.model ?? '',
      year: vehicle?.year ?? null,
      mileageValue: vehicle?.mileageValue ?? null,
      mileageUnit: vehicle?.mileageUnit ?? 'KILOMETERS',
    },
  };
}

/** Validation of the type-specific details. */
export const accountDetailsSchema = schema<AccountModel>(schemaPath => {
  min(schemaPath.creditCard.availableCredit, 0);
  min(schemaPath.creditCard.minimumPayment, 0);
  min(schemaPath.creditCard.apr, 0);
  min(schemaPath.creditCard.annualFee, 0);
  min(schemaPath.loan.interestRate, 0);
  min(schemaPath.loan.termMonths, 1);
  min(schemaPath.loan.initialBalance, 0);
  min(schemaPath.property.yearBuilt, 1);
  min(schemaPath.property.areaValue, 0);
  min(schemaPath.vehicle.year, 1);
  min(schemaPath.vehicle.mileageValue, 0);
});

/** The last day of the given `YYYY-MM` month as `YYYY-MM-DD`. */
function endOfMonth(month: string): string | null {
  const [year, monthIndex] = month.split('-').map(Number);
  if (!year || !monthIndex) {
    return null;
  }
  const lastDay = new Date(Date.UTC(year, monthIndex, 0)).getUTCDate();
  return `${month}-${String(lastDay).padStart(2, '0')}`;
}

/**
 * The type-specific details of the model; the backend only accepts the
 * details matching the account type.
 */
export function toAccountDetails(model: AccountModel): {
  creditCard?: CreditCardDetailsDto;
  loan?: LoanDetailsDto;
  property?: PropertyDetailsDto;
  vehicle?: VehicleDetailsDto;
} {
  switch (model.type) {
    case 'CREDIT_CARD': {
      const { expirationMonth, ...creditCard } = model.creditCard;
      return {
        creditCard: {
          ...creditCard,
          expirationDate: endOfMonth(expirationMonth),
        },
      };
    }
    case 'LOAN':
      return { loan: model.loan };
    case 'PROPERTY':
      return { property: model.property };
    case 'VEHICLE':
      return {
        vehicle: {
          ...model.vehicle,
          make: model.vehicle.make || null,
          model: model.vehicle.model || null,
        },
      };
    default:
      return {};
  }
}
