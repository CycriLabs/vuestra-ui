/** Permission on a single entity; each level includes the ones before. */
export type Permission = 'READ' | 'WRITE' | 'MANAGE';

/** All permissions, lowest first. */
export const PERMISSIONS: readonly Permission[] = ['READ', 'WRITE', 'MANAGE'];

/**
 * Whether a permission includes the required one, e.g. `MANAGE` includes
 * `WRITE`; `false` without a permission.
 */
export function includesPermission(
  permission: Permission | null | undefined,
  required: Permission
): boolean {
  return (
    !!permission &&
    PERMISSIONS.indexOf(permission) >= PERMISSIONS.indexOf(required)
  );
}

/** `AUTHENTICATED` entities can be read by all registered users. */
export type Visibility = 'PRIVATE' | 'AUTHENTICATED';

export type PrincipalType = 'PERSON' | 'ORGANIZATION';

/** A person or organization that owns an entity or has access to it. */
export interface PrincipalDto {
  type: PrincipalType;
  id: string;
  /** Missing if the person or organization no longer exists. */
  name?: string | null;
  email?: string | null;
  /** Whether the person or organization no longer exists. */
  unknown: boolean;
}

export interface AclEntryDto {
  principal: PrincipalDto;
  permission: Permission;
}

/** Owner, visibility and entries of an entity. */
export interface AccessDto {
  /** Missing for entities without owner. */
  owner?: PrincipalDto | null;
  visibility: Visibility;
  entries: AclEntryDto[];
  /** Missing if the current user has no access any more. */
  myPermission?: Permission | null;
}

export interface GrantDto {
  principalType: PrincipalType;
  principalId: string;
  permission: Permission;
}

/** Replaces the visibility and all entries of an entity. */
export interface UpdateAccessDto {
  visibility: Visibility;
  entries: GrantDto[];
}

export interface TransferOwnershipDto {
  ownerType: PrincipalType;
  ownerId: string;
}
