import { AddressDto, PersonStatus } from './person';

export type OrganizationRole = 'OWNER' | 'ADMIN' | 'EMPLOYEE';

export const OrganizationRoleMapping: Record<OrganizationRole, string> = {
  ['OWNER']: 'organizationRole.owner',
  ['ADMIN']: 'organizationRole.admin',
  ['EMPLOYEE']: 'organizationRole.employee',
};

/**
 * Address as sent to the backend; the backend adds the base fields.
 */
export type EditAddressDto = Partial<
  Pick<
    AddressDto,
    'country' | 'region' | 'zipCode' | 'city' | 'street' | 'houseNumber'
  >
>;

/**
 * An organization of the current person, with the person's role and the number of active
 * employees.
 */
export interface OrganizationDto {
  id: string;
  name: string;
  email?: string | null;
  address?: AddressDto | null;
  status: PersonStatus;
  myRole: OrganizationRole;
  employeeCount: number;
  creator?: string;
  created: string;
  updated: string;
}

export interface CreateOrganizationDto {
  name: string;
  email?: string | null;
  address?: EditAddressDto | null;
}

/**
 * Replaces name, email and address; `null` removes email or address.
 */
export type UpdateOrganizationDto = CreateOrganizationDto;
