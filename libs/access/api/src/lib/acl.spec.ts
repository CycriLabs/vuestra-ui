import { includesPermission } from './acl';

describe('includesPermission', () => {
  it('should include the lower permissions', () => {
    expect(includesPermission('MANAGE', 'READ')).toBe(true);
    expect(includesPermission('WRITE', 'WRITE')).toBe(true);
    expect(includesPermission('READ', 'WRITE')).toBe(false);
    expect(includesPermission('WRITE', 'MANAGE')).toBe(false);
  });

  it('should include nothing without a permission', () => {
    expect(includesPermission(undefined, 'READ')).toBe(false);
    expect(includesPermission(null, 'READ')).toBe(false);
  });
});
