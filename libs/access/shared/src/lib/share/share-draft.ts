import {
  AccessDto,
  AclEntryDto,
  Permission,
  PrincipalDto,
  UpdateAccessDto,
  Visibility,
} from '@vuestra/access/api';

/** The access of an entity while it is edited. */
export interface ShareDraft {
  owner: PrincipalDto | null;
  visibility: Visibility;
  entries: readonly AclEntryDto[];
}

export function isSamePrincipal(
  a: PrincipalDto | null | undefined,
  b: PrincipalDto | null | undefined
): boolean {
  return a?.id === b?.id && a?.type === b?.type;
}

export function toDraft(access: AccessDto): ShareDraft {
  return {
    owner: access.owner ?? null,
    visibility: access.visibility,
    entries: access.entries,
  };
}

/** Sets the permission of the principal, which is added if it has none. */
export function withEntry(
  entries: readonly AclEntryDto[],
  principal: PrincipalDto,
  permission: Permission
): AclEntryDto[] {
  return entries.some(entry => isSamePrincipal(entry.principal, principal))
    ? entries.map(entry =>
        isSamePrincipal(entry.principal, principal)
          ? { ...entry, permission }
          : entry
      )
    : [...entries, { principal, permission }];
}

/** Whether the owner is to be transferred. */
export function ownerChanged(access: AccessDto, draft: ShareDraft): boolean {
  return !!draft.owner && !isSamePrincipal(access.owner, draft.owner);
}

/**
 * The visibility and entries to save, or `null` if they are the ones of the
 * access already.
 */
export function toUpdate(
  access: AccessDto,
  draft: Pick<ShareDraft, 'visibility' | 'entries'>
): UpdateAccessDto | null {
  const unchanged =
    access.visibility === draft.visibility &&
    access.entries.length === draft.entries.length &&
    draft.entries.every(entry =>
      access.entries.some(
        saved =>
          isSamePrincipal(saved.principal, entry.principal) &&
          saved.permission === entry.permission
      )
    );
  return unchanged
    ? null
    : {
        visibility: draft.visibility,
        entries: draft.entries.map(({ principal, permission }) => ({
          principalType: principal.type,
          principalId: principal.id,
          permission,
        })),
      };
}
