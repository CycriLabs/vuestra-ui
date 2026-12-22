import { AccessDto, PrincipalDto } from '@vuestra/access/api';
import {
  ownerChanged,
  remainingEntries,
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
});
