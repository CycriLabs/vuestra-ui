import de from '../../i18n/roles/de.json';
import en from '../../i18n/roles/en.json';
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

  it('should label the permission of the agent sessions', () => {
    const [group] = groupPermissions([
      {
        key: 'agent-sessions.create',
        module: 'agent-sessions',
        description: '',
      },
    ]);

    expect(group.label).toBe('module.agentSessions');
    expect(group.permissions[0].label).toBe('permission.agentSessionsCreate');
    for (const texts of [de, en]) {
      expect(texts.module.agentSessions).toBeTruthy();
      expect(texts.permission.agentSessionsCreate).toBeTruthy();
    }
  });

  it('should label the permission to create persons', () => {
    const [group] = groupPermissions([
      { key: 'persons.create', module: 'persons', description: '' },
    ]);

    expect(group.label).toBe('module.persons');
    expect(group.permissions[0].label).toBe('permission.personsCreate');
    for (const texts of [de, en]) {
      expect(texts.module.persons).toBeTruthy();
      expect(texts.permission.personsCreate).toBeTruthy();
    }
  });

  it('should label the permission to manage workflows', () => {
    const [group] = groupPermissions([
      { key: 'workflows.manage', module: 'projects', description: '' },
    ]);

    expect(group.label).toBe('module.projects');
    expect(group.permissions[0].label).toBe('permission.workflowsManage');
    for (const texts of [de, en]) {
      expect(texts.module.projects).toBeTruthy();
      expect(texts.permission.workflowsManage).toBeTruthy();
    }
  });
});
