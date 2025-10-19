export type PersonType = 'NATURAL' | 'JURISTIC';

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
  personType: PersonType;
  name: string;
  email: string;
  address: AddressDto;
  settings: SettingsDto;
}
