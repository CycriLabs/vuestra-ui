import { Permission, PrincipalType, Visibility } from '@vuestra/access/api';
import { AccountBalanceType } from './account-balance-type';
import { AccountClassification } from './account-classification';
import {
  CreditCardDetailsDto,
  LoanDetailsDto,
  PropertyDetailsDto,
  VehicleDetailsDto,
} from './account-details';
import { AccountStatus } from './account-status';
import { AccountType } from './account-type';
import { AssetClass, AssetSubClass } from './asset-class';
import { InstitutionDto } from './institution';

export interface AccountDto {
  id: string;
  name: string;
  description?: string;
  type: AccountType;
  subtype?: string;
  assetClass?: AssetClass;
  assetSubClass?: AssetSubClass;
  currency: string;
  status: AccountStatus;
  institution?: InstitutionDto;
  balance: number;
  cashBalance: number;
  /** Derived from {@link type}. */
  classification: AccountClassification;
  /** Derived from {@link type}. */
  balanceType: AccountBalanceType;
  creditCard?: CreditCardDetailsDto;
  loan?: LoanDetailsDto;
  property?: PropertyDetailsDto;
  vehicle?: VehicleDetailsDto;
  /** Missing for accounts without owner. */
  ownerType?: PrincipalType | null;
  ownerId?: string | null;
  visibility?: Visibility | null;
  /** What the current user may do. */
  myPermission?: Permission | null;
  creator: string;
  created: string;
  updated: string;
}
