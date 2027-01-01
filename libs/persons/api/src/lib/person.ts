import { CollectionRequestDto } from '@vuestra/backend/api';

export type PersonType = 'NATURAL' | 'JURISTIC';

export type PersonStatus = 'ACTIVE' | 'ARCHIVED';

export const PersonTypeMapping: Record<PersonType, string> = {
  ['NATURAL']: 'personType.natural',
  ['JURISTIC']: 'personType.juristic',
};

export interface BaseDto {
  creator?: string;
  created: string;
  updated: string;
}

export interface AddressDto extends BaseDto {
  country: string;
  region: string;
  zipCode: string;
  city: string;
  street: string;
  houseNumber: string;
}

export interface SettingsDto extends BaseDto {
  theme: string;
}

/** A person as lists and pickers show it, see {@link PersonDto} for the own one. */
export interface PersonSummaryDto {
  id: string;
  firstName: string;
  lastName?: string | null;
  /** Only sent for the user and their colleagues. */
  email?: string | null;
}

export interface PersonsRequestParamDto extends CollectionRequestDto {
  /** Part of the first, last or full name. */
  search?: string;
  /** Only the persons with these IDs. */
  id?: readonly string[];
}

export interface PersonDto extends BaseDto {
  id: string;
  personType: PersonType;
  status: PersonStatus;
  firstName: string;
  lastName?: string;
  /** May be missing, e.g. for employees without a login. */
  email?: string | null;
  address: AddressDto;
  settings: SettingsDto;
  /** Time of the first login; missing if the person never logged in. */
  loginConnectedAt?: string | null;
}
