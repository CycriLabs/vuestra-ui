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

function permissionOf(
  entries: readonly AclEntryDto[],
  principal: PrincipalDto
): Permission | undefined {
  return entries.find(entry => isSamePrincipal(entry.principal, principal))
    ?.permission;
}

/** Whether the user added, changed or removed the entry of the principal. */
function entryChanged(
  access: AccessDto,
  draft: ShareDraft,
  principal: PrincipalDto
): boolean {
  return (
    permissionOf(access.entries, principal) !==
    permissionOf(draft.entries, principal)
  );
}

/**
 * Whether the draft lets the principal manage the entity if the backend adds a
 * `MANAGE` entry for them: a change of the user wins over that entry.
 */
export function keepsManage(
  access: AccessDto,
  draft: ShareDraft,
  principal: PrincipalDto
): boolean {
  return (
    !entryChanged(access, draft, principal) ||
    permissionOf(draft.entries, principal) === 'MANAGE'
  );
}

/**
 * Applies the changes the draft makes to `access` to the `latest` access, e.g.
 * the one after a transfer: what the user changed wins, anything else is taken
 * from `latest`.
 */
export function rebase(
  access: AccessDto,
  latest: AccessDto,
  draft: ShareDraft
): ShareDraft {
  const kept = draft.entries.flatMap(entry => {
    if (entryChanged(access, draft, entry.principal)) {
      return [entry];
    }
    return latest.entries.filter(other =>
      isSamePrincipal(other.principal, entry.principal)
    );
  });
  const added = latest.entries.filter(
    ({ principal }) =>
      !permissionOf(draft.entries, principal) &&
      !entryChanged(access, draft, principal)
  );
  return {
    owner: isSamePrincipal(access.owner, draft.owner)
      ? (latest.owner ?? null)
      : draft.owner,
    visibility:
      access.visibility === draft.visibility
        ? latest.visibility
        : draft.visibility,
    entries: [...kept, ...added],
  };
}

/** Whether the owner is to be transferred. */
export function ownerChanged(access: AccessDto, draft: ShareDraft): boolean {
  return !!draft.owner && !isSamePrincipal(access.owner, draft.owner);
}

/**
 * The entries to save: a person who becomes the owner needs no entry any more.
 * An organization keeps its one, which is what gives its members access.
 */
export function remainingEntries(
  access: AccessDto,
  draft: ShareDraft
): readonly AclEntryDto[] {
  return draft.owner?.type === 'PERSON' && ownerChanged(access, draft)
    ? draft.entries.filter(
        entry => !isSamePrincipal(entry.principal, draft.owner)
      )
    : draft.entries;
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
