import {
  CreditCardDetailsDto,
  LoanDetailsDto,
  PropertyDetailsDto,
  VehicleDetailsDto,
} from './account-details';
import { AccountStatus } from './account-status';
import { AssetClass, AssetSubClass } from './asset-class';

export interface UpdateAccountDto {
  name?: string;
  description?: string | null;
  subtype?: string | null;
  assetClass?: AssetClass | null;
  assetSubClass?: AssetSubClass | null;
  /** The currency of an account cannot be changed once set. */
  currency?: string;
  status?: AccountStatus;
  institutionId?: string | null;
  creditCard?: CreditCardDetailsDto | null;
  loan?: LoanDetailsDto | null;
  property?: PropertyDetailsDto | null;
  vehicle?: VehicleDetailsDto | null;
}
