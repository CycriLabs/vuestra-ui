import { inject } from '@angular/core';
import { includesPermission } from '@vuestra/access/api';
import { PermissionsService } from '@vuestra/access/data-access';
import {
  COMMAND_MODE,
  CommandItem,
  registerCommands,
} from '@vuestra/components/command-bar';
import { translate } from '@vuestra/core/i18n';
import { ProjectDto } from '@vuestra/projects/api';

/** The tabs of a project: path and translation key of the label. */
const TABS: [path: string, label: string][] = [
  ['details', 'overview'],
  ['issues', 'issues'],
  ['boards', 'board'],
  ['backlog', 'backlog'],
  ['sprint', 'sprint'],
  ['milestones', 'milestones'],
  ['workflow', 'workflow'],
];
const SCRUM_TABS = ['backlog', 'sprint'];

/**
 * Adds the tabs of the project and "Create issue in <project>" to the
 * command bar while the project is shown. Must be called in an injection
 * context.
 */
export function registerProjectCommands(
  project: () => ProjectDto | undefined,
  createIssue: (project: ProjectDto) => void
): void {
  const permissions = inject(PermissionsService);
  registerCommands({
    items: () => {
      const current = project();
      return current ? tabCommands(current) : [];
    },
  });
  registerCommands({
    mode: COMMAND_MODE.commands,
    items: () => {
      const current = project();
      return current &&
        permissions.has('issues.create') &&
        includesPermission(current.myPermission, 'WRITE')
        ? [
            {
              id: `project:${current.id}:create-issue`,
              title: translate('projects.commands.createIssueIn', {
                title: current.title,
              }),
              group: groupOf(current),
              icon: 'add_task',
              keywords: ['commandBar.commands.createIssue.keywords'],
              run: () => createIssue(current),
            },
          ]
        : [];
    },
  });
}

function tabCommands(project: ProjectDto): CommandItem[] {
  return TABS.filter(
    ([path]) => project.scrumEnabled || !SCRUM_TABS.includes(path)
  ).map(([path, label]) => ({
    id: `project:${project.id}:${path}`,
    title: `projects.secViewProject.${label}`,
    group: groupOf(project),
    icon: 'tab',
    url: `/projects/${project.slug}/${path}`,
  }));
}

function groupOf(project: ProjectDto): string {
  return translate('projects.commands.group', { title: project.title });
}
