import { PermissionDefinitionDto, RolePermission } from '@vuestra/access/api';

/** Translation keys of the permissions the UI knows. */
const PERMISSION_LABELS: Record<RolePermission, string> = {
  'access.roles.manage': 'permission.rolesManage',
  'accounting.accounts.create': 'permission.accountsCreate',
  'agent-sessions.create': 'permission.agentSessionsCreate',
  'ai-nexus.chat.create': 'permission.chatCreate',
  'ai-nexus.receipts.parse': 'permission.receiptsParse',
  'issues.create': 'permission.issuesCreate',
  'persons.create': 'permission.personsCreate',
  'posts.create': 'permission.postsCreate',
  'projects.create': 'permission.projectsCreate',
  'workflows.manage': 'permission.workflowsManage',
};

const MODULE_LABELS: Record<string, string> = {
  access: 'module.access',
  accounting: 'module.accounting',
  'agent-sessions': 'module.agentSessions',
  'ai-nexus': 'module.aiNexus',
  blog: 'module.blog',
  persons: 'module.persons',
  projects: 'module.projects',
};

export interface PermissionOption {
  key: string;
  /** Translation key; missing for permissions the UI does not know yet. */
  label?: string;
  /** Description of the backend, in English. */
  description: string;
}

export interface PermissionGroup {
  module: string;
  /** Translation key; missing for modules the UI does not know yet. */
  label?: string;
  permissions: PermissionOption[];
}

/** Groups the permission catalog by module, in the order of the catalog. */
export function groupPermissions(
  catalog: readonly PermissionDefinitionDto[]
): PermissionGroup[] {
  const groups = new Map<string, PermissionGroup>();
  for (const { key, module, description } of catalog) {
    const group = groups.get(module) ?? {
      module,
      label: MODULE_LABELS[module],
      permissions: [],
    };
    group.permissions.push({
      key,
      label: PERMISSION_LABELS[key as RolePermission],
      description,
    });
    groups.set(module, group);
  }
  return [...groups.values()];
}
