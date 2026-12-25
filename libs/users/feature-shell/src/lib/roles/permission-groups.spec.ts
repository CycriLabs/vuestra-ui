import { groupPermissions } from './permission-groups';

describe('groupPermissions', () => {
  it('should group by module and keep permissions the UI does not know', () => {
    const groups = groupPermissions([
      { key: 'issues.create', module: 'projects', description: 'Issues' },
      { key: 'new.thing', module: 'new', description: 'A new thing' },
      { key: 'projects.create', module: 'projects', description: 'Projects' },
    ]);

    expect(groups).toEqual([
      {
        module: 'projects',
        label: 'module.projects',
        permissions: [
          {
            key: 'issues.create',
            label: 'permission.issuesCreate',
            description: 'Issues',
          },
          {
            key: 'projects.create',
            label: 'permission.projectsCreate',
            description: 'Projects',
          },
        ],
      },
      {
        module: 'new',
        label: undefined,
        permissions: [
          { key: 'new.thing', label: undefined, description: 'A new thing' },
        ],
      },
    ]);
  });
});
