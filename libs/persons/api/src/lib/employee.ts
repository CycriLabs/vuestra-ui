import { CollectionRequestDto } from '@vuestra/backend/api';
import { OrganizationRole } from './organization';
import { TeamRefDto } from './team';

export type LoginStatus = 'CONNECTED' | 'NOT_CONNECTED' | 'NO_EMAIL';

export const LoginStatusMapping: Record<LoginStatus, string> = {
  ['CONNECTED']: 'loginStatus.connected',
  ['NOT_CONNECTED']: 'loginStatus.notConnected',
  ['NO_EMAIL']: 'loginStatus.noEmail',
};

/**
 * Employment of a person by an organization, with the data of the person. Dates are ISO dates
 * (`yyyy-MM-dd`) and inclusive.
 */
export interface EmployeeDto {
  employmentId: string;
  personId: string;
  firstName: string;
  lastName?: string | null;
  email?: string | null;
  jobTitle?: string | null;
  role: OrganizationRole;
  startDate?: string | null;
  endDate?: string | null;
  loginStatus: LoginStatus;
  /** The teams of the employee in the organization, by name. */
  teams?: TeamRefDto[];
}

/**
 * Employs an existing person by `personId`, or a person by name and optional email. A person
 * with the email is reused; otherwise a person is created and connected on its first login.
 */
export interface AddEmployeeDto {
  personId?: string;
  firstName?: string;
  lastName?: string | null;
  email?: string | null;
  jobTitle?: string | null;
  /** Defaults to `EMPLOYEE`. */
  role?: OrganizationRole;
  startDate?: string | null;
  endDate?: string | null;
}

export interface UpdateEmploymentDto {
  jobTitle?: string | null;
  role: OrganizationRole;
  startDate?: string | null;
  endDate?: string | null;
}

export interface EmployeesRequestParamDto extends CollectionRequestDto {
  /** Case-insensitive search in first name, last name and email. */
  search?: string;
  role?: OrganizationRole;
  /** Include employments that ended before today. */
  includeFormer?: boolean;
  /** Only members of this team. */
  teamId?: string;
}
