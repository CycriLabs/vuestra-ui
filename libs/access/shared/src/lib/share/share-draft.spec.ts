import { AccessDto, PrincipalDto } from '@vuestra/access/api';
import {
  keepsManage,
  ownerChanged,
  rebase,
  remainingEntries,
  ShareDraft,
  toDraft,
  toUpdate,
  withEntry,
} from './share-draft';

const person = (id: string): PrincipalDto => ({
  type: 'PERSON',
  id,
  name: id,
  unknown: false,
});

const ACCESS: AccessDto = {
  owner: person('alice'),
  visibility: 'PRIVATE',
  entries: [{ principal: person('bob'), permission: 'READ' }],
};

describe('share draft', () => {
  it('should have nothing to save without changes', () => {
    expect(toUpdate(ACCESS, toDraft(ACCESS))).toBeNull();
    expect(ownerChanged(ACCESS, toDraft(ACCESS))).toBe(false);
  });

  it('should save all entries once one of them changes', () => {
    const entries = withEntry(ACCESS.entries, person('bob'), 'WRITE');

    expect(toUpdate(ACCESS, { ...toDraft(ACCESS), entries })).toEqual({
      visibility: 'PRIVATE',
      entries: [
        { principalType: 'PERSON', principalId: 'bob', permission: 'WRITE' },
      ],
    });
  });

  it('should save removed entries and a new visibility', () => {
    expect(toUpdate(ACCESS, { ...toDraft(ACCESS), entries: [] })).toEqual({
      visibility: 'PRIVATE',
      entries: [],
    });
    expect(
      toUpdate(ACCESS, { ...toDraft(ACCESS), visibility: 'AUTHENTICATED' })
        ?.visibility
    ).toBe('AUTHENTICATED');
  });

  it('should drop the entry of a person who becomes the owner', () => {
    const draft = { ...toDraft(ACCESS), owner: person('bob') };

    expect(remainingEntries(ACCESS, draft)).toEqual([]);
    expect(remainingEntries(ACCESS, toDraft(ACCESS))).toEqual(ACCESS.entries);
  });

  it('should keep the entry of an organization that becomes the owner', () => {
    const organization = { ...person('acme'), type: 'ORGANIZATION' } as const;
    const access: AccessDto = {
      ...ACCESS,
      entries: [{ principal: organization, permission: 'READ' }],
    };

    expect(
      remainingEntries(access, { ...toDraft(access), owner: organization })
    ).toEqual(access.entries);
  });

  it('should tell persons and organizations with the same ID apart', () => {
    const organization = { ...person('bob'), type: 'ORGANIZATION' } as const;

    expect(withEntry(ACCESS.entries, organization, 'READ')).toHaveLength(2);
    expect(
      ownerChanged(
        { ...ACCESS, owner: person('bob') },
        { ...toDraft(ACCESS), owner: organization }
      )
    ).toBe(true);
  });

  describe('after a newer access was loaded', () => {
    const manage = {
      principal: person('alice'),
      permission: 'MANAGE',
    } as const;
    const transferred: AccessDto = {
      ...ACCESS,
      owner: person('carol'),
      entries: [...ACCESS.entries, manage],
    };
    const draft = { ...toDraft(ACCESS), owner: person('carol') };

    it('should take over added, changed and removed entries', () => {
      expect(rebase(ACCESS, transferred, draft).entries).toEqual(
        transferred.entries
      );
      const raised = withEntry(ACCESS.entries, person('bob'), 'MANAGE');
      expect(
        rebase(ACCESS, { ...ACCESS, entries: raised }, draft).entries
      ).toEqual(raised);
      expect(rebase(ACCESS, { ...ACCESS, entries: [] }, draft).entries).toEqual(
        []
      );
    });

    it('should keep the changes of the user', () => {
      const dave = { principal: person('dave'), permission: 'READ' } as const;

      expect(
        rebase(ACCESS, transferred, { ...draft, entries: [dave] }).entries
      ).toEqual([dave, manage]);
      expect(
        rebase(ACCESS, transferred, {
          ...draft,
          visibility: 'AUTHENTICATED',
          entries: withEntry(ACCESS.entries, person('bob'), 'WRITE'),
        })
      ).toEqual({
        owner: person('carol'),
        visibility: 'AUTHENTICATED',
        entries: [{ principal: person('bob'), permission: 'WRITE' }, manage],
      });
    });

    it('should change nothing when applied twice', () => {
      const once = rebase(ACCESS, transferred, { ...draft, entries: [] });

      expect(rebase(ACCESS, transferred, once)).toEqual(once);
    });

    it('should take over the owner unless the user chose one', () => {
      expect(rebase(ACCESS, transferred, toDraft(ACCESS)).owner?.id).toBe(
        'carol'
      );
      expect(
        rebase(ACCESS, transferred, { ...draft, owner: person('dave') }).owner
          ?.id
      ).toBe('dave');
    });
  });

  it('should tell whether a change prevents that a person can manage', () => {
    const withBob = (entries: ShareDraft['entries']) =>
      keepsManage(ACCESS, { ...toDraft(ACCESS), entries }, person('bob'));

    expect(withBob(ACCESS.entries)).toBe(true);
    expect(withBob(withEntry([], person('bob'), 'MANAGE'))).toBe(true);
    expect(withBob(withEntry([], person('bob'), 'WRITE'))).toBe(false);
    expect(withBob([])).toBe(false);
  });
});
