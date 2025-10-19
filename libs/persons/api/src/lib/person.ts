export type PersonType = 'NATURAL' | 'JURISTIC';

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

export interface PersonDto extends BaseDto {
  id: string;
  personType: PersonType;
  firstName: string;
  lastName?: string;
  email: string;
  address: AddressDto;
  settings: SettingsDto;
}
