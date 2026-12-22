/**
 * Permissions granted by roles: what a user may do in general. What a user may
 * do with a single entity is its `Permission`.
 */
export type RolePermission =
  | 'access.roles.manage'
  | 'accounting.accounts.create'
  | 'ai-nexus.chat.create'
  | 'ai-nexus.receipts.parse'
  | 'issues.create'
  | 'posts.create'
  | 'projects.create';

export interface ProfilePermissionsDto {
  /** Keys of the permissions; may contain ones the UI does not know. */
  permissions: string[];
}
