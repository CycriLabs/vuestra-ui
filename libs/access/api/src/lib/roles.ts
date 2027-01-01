/**
 * Permissions granted by roles: what a user may do in general. What a user may
 * do with a single entity is its `Permission`.
 */
export type RolePermission =
  | 'access.roles.manage'
  | 'accounting.accounts.create'
  | 'agent-sessions.create'
  | 'ai-nexus.chat.create'
  | 'ai-nexus.receipts.parse'
  | 'issues.create'
  | 'persons.create'
  | 'posts.create'
  | 'projects.create'
  | 'workflows.manage';

export interface ProfilePermissionsDto {
  /** Keys of the permissions; may contain ones the UI does not know. */
  permissions: string[];
}

/** A permission of the catalog, which roles can grant. */
export interface PermissionDefinitionDto {
  key: string;
  /** The module that declares the permission, e.g. `projects`. */
  module: string;
  description: string;
}

/** Code of the role whose last member cannot be removed. */
export const ADMINISTRATOR_ROLE = 'administrator';

/** A set of permissions, assigned to persons or valid for every person. */
export interface RoleDto {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  /** System roles cannot be renamed or deleted. */
  system: boolean;
  /** Applies to every person without an assignment. */
  defaultForAll: boolean;
  /** Grants every permission; `permissions` is empty. */
  allPermissions: boolean;
  permissions: string[];
  /** Number of persons the role is assigned to. */
  assignmentCount: number;
}

/** A new role or the changes of one; replaces all permissions. */
export interface SaveRoleDto {
  name: string;
  description: string;
  permissions: string[];
}

/** A person a role is assigned to. */
export interface RoleMemberDto {
  personId: string;
  /** Name and email are missing if the person no longer exists. */
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
}
