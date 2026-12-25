import { Visibility } from '@vuestra/access/api';
import {
  CreditCardDetailsDto,
  LoanDetailsDto,
  PropertyDetailsDto,
  VehicleDetailsDto,
} from './account-details';
import { AccountStatus } from './account-status';
import { AccountType } from './account-type';
import { AssetClass, AssetSubClass } from './asset-class';

export interface CreateAccountDto {
  name: string;
  description?: string | null;
  type: AccountType;
  subtype?: string | null;
  assetClass?: AssetClass | null;
  assetSubClass?: AssetSubClass | null;
  currency: string;
  status: AccountStatus;
  /** Stored as OPENING_ANCHOR valuation. */
  initialBalance?: number | null;
  institutionId?: string | null;
  /** Only accepted for accounts of type CREDIT_CARD. */
  creditCard?: CreditCardDetailsDto | null;
  /** Only accepted for accounts of type LOAN. */
  loan?: LoanDetailsDto | null;
  /** Only accepted for accounts of type PROPERTY. */
  property?: PropertyDetailsDto | null;
  /** Only accepted for accounts of type VEHICLE. */
  vehicle?: VehicleDetailsDto | null;
  /** The owning organization; missing for the current person. */
  organizationId?: string;
  /** `PRIVATE` if missing. */
  visibility?: Visibility;
}
