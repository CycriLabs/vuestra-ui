/** A team an employee belongs to. */
export interface TeamRefDto {
  id: string;
  name: string;
}

/** An employee in a team; dates are ISO dates. */
export interface TeamMemberDto {
  employmentId: string;
  personId: string;
  firstName: string;
  lastName?: string | null;
  email?: string | null;
  jobTitle?: string | null;
  /** Former employees keep their memberships. */
  endDate?: string | null;
}

/**
 * Group of employees of an organization, e.g. to restrict floor plans and
 * desks to it. Lists leave out `members`.
 */
export interface TeamDto {
  id: string;
  organizationId: string;
  name: string;
  description?: string | null;
  memberCount: number;
  /** By last name and first name; only when reading a single team. */
  members?: TeamMemberDto[];
}

/** Name (at most 100 characters, unique in the organization) and description. */
export interface SaveTeamDto {
  name: string;
  description?: string | null;
}

/** Employments to add; members already in the team are ignored. */
export interface AddTeamMembersDto {
  employmentIds: string[];
}

/** Codes of rejected team changes (400 `VALIDATION_ERROR`). */
export type TeamErrorCode =
  | 'TEAM_NAME_DUPLICATE'
  | 'TEAM_MEMBER_NOT_EMPLOYED'
  | 'TEAM_IN_USE';
