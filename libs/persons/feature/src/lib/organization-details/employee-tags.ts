import { TagVariant } from '@vuestra/components/tag';
import { LoginStatus, OrganizationRole } from '@vuestra/persons/api';

/** Tag colours of the roles in an organization. */
export const ROLE_VARIANTS: Record<OrganizationRole, TagVariant> = {
  OWNER: 'primary',
  ADMIN: 'info',
  EMPLOYEE: 'default',
};

/** Tag colours of the login states of employees. */
export const LOGIN_STATUS_VARIANTS: Record<LoginStatus, TagVariant> = {
  CONNECTED: 'success',
  NOT_CONNECTED: 'warning',
  NO_EMAIL: 'default',
};
