import {
  OrganizationRole,
  OrganizationRoleMapping,
} from '@vuestra/persons/api';
import { format, parse } from '@vuestra/core/time';

/** Format of employment dates, e.g. '2026-10-17'. */
export const EMPLOYMENT_DATE_FORMAT = 'yyyy-MM-dd';

export interface EmploymentDialogData {
  /** Role of the current person; only owners may grant the role owner. */
  myRole: OrganizationRole;
}

export interface RoleOption {
  value: OrganizationRole;
  label: string;
}

/**
 * The roles the current person may assign: owners all of them, admins all but
 * owner. The current role of an employment stays selectable.
 */
export function roleOptions(
  myRole: OrganizationRole,
  translate: (key: string) => string,
  currentRole?: OrganizationRole
): RoleOption[] {
  return (Object.keys(OrganizationRoleMapping) as OrganizationRole[])
    .filter(
      role => role !== 'OWNER' || myRole === 'OWNER' || role === currentRole
    )
    .map(role => ({
      value: role,
      label: translate(OrganizationRoleMapping[role]),
    }));
}

export function parseEmploymentDate(value?: string | null): Date | null {
  return value ? parse(value, EMPLOYMENT_DATE_FORMAT, new Date()) : null;
}

export function formatEmploymentDate(value: Date | null): string | null {
  return value ? format(value, EMPLOYMENT_DATE_FORMAT) : null;
}

/** Whether the end date is before the start date; both are inclusive. */
export function endsBeforeStart(
  startDate: Date | null,
  endDate: Date | null
): boolean {
  if (!startDate || !endDate) {
    return false;
  }
  return (
    format(endDate, EMPLOYMENT_DATE_FORMAT) <
    format(startDate, EMPLOYMENT_DATE_FORMAT)
  );
}
