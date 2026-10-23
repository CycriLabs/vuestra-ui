import {
  endsBeforeStart,
  formatEmploymentDate,
  parseEmploymentDate,
  roleOptions,
} from './employment-model';

const translate = (key: string) => `t:${key}`;

describe('employment model', () => {
  it('offers the owner role only to owners', () => {
    expect(roleOptions('OWNER', translate).map(o => o.value)).toEqual([
      'OWNER',
      'ADMIN',
      'EMPLOYEE',
    ]);
    expect(roleOptions('ADMIN', translate).map(o => o.value)).toEqual([
      'ADMIN',
      'EMPLOYEE',
    ]);
    expect(roleOptions('ADMIN', translate)[0].label).toBe(
      't:organizationRole.admin'
    );
  });

  it('keeps the current owner role selectable for admins', () => {
    expect(roleOptions('ADMIN', translate, 'OWNER').map(o => o.value)).toEqual([
      'OWNER',
      'ADMIN',
      'EMPLOYEE',
    ]);
  });

  it('converts employment dates', () => {
    const date = parseEmploymentDate('2026-10-17')!;

    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(9);
    expect(date.getDate()).toBe(17);
    expect(formatEmploymentDate(date)).toBe('2026-10-17');
    expect(parseEmploymentDate(null)).toBeNull();
    expect(formatEmploymentDate(null)).toBeNull();
  });

  it('detects end dates before the start date', () => {
    const start = parseEmploymentDate('2026-10-17');

    expect(endsBeforeStart(start, parseEmploymentDate('2026-10-16'))).toBe(
      true
    );
    expect(endsBeforeStart(start, parseEmploymentDate('2026-10-17'))).toBe(
      false
    );
    expect(endsBeforeStart(start, null)).toBe(false);
    expect(endsBeforeStart(null, start)).toBe(false);
  });
});
