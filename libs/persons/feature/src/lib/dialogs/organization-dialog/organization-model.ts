import {
  CreateOrganizationDto,
  EditAddressDto,
  OrganizationDto,
} from '@vuestra/persons/api';

export interface OrganizationDialogData {
  /** The organization to edit; a new organization is created without. */
  organization?: OrganizationDto | null;
}

export interface OrganizationModel {
  name: string;
  email: string;
  street: string;
  houseNumber: string;
  zipCode: string;
  city: string;
  region: string;
  country: string;
}

const ADDRESS_FIELDS = [
  'street',
  'houseNumber',
  'zipCode',
  'city',
  'region',
  'country',
] as const satisfies readonly (keyof EditAddressDto &
  keyof OrganizationModel)[];

export function toOrganizationModel(
  organization?: OrganizationDto | null
): OrganizationModel {
  const address = organization?.address;
  return {
    name: organization?.name ?? '',
    email: organization?.email ?? '',
    street: address?.street ?? '',
    houseNumber: address?.houseNumber ?? '',
    zipCode: address?.zipCode ?? '',
    city: address?.city ?? '',
    region: address?.region ?? '',
    country: address?.country ?? '',
  };
}

/**
 * The organization to create or update. Blank values are sent as `null`; an
 * address without any value is removed.
 */
export function toOrganizationDto(
  model: OrganizationModel
): CreateOrganizationDto {
  const address: EditAddressDto = {};
  for (const field of ADDRESS_FIELDS) {
    const value = model[field].trim();
    if (value) {
      address[field] = value;
    }
  }
  return {
    name: model.name.trim(),
    email: model.email.trim() || null,
    address: Object.keys(address).length > 0 ? address : null,
  };
}
