import { WidgetDefinition } from '@vuestra/dashboard/widgets';
import { PROJECTS_WIDGETS_I18N } from '../i18n';

export const assignedIssuesWidget: WidgetDefinition = {
  type: 'projects.assigned-issues',
  title: 'assignedIssues.title',
  i18n: PROJECTS_WIDGETS_I18N,
  icon: 'assignment_ind',
  size: { w: 6, h: 5 },
  minSize: { w: 5, h: 4 },
  config: {},
  load: () => import('./assigned-issues').then(m => m.AssignedIssues),
};
