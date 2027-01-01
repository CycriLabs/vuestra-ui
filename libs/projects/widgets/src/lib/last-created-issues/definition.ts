import { WidgetDefinition } from '@vuestra/dashboard/widgets';
import { PROJECTS_WIDGETS_I18N } from '../i18n';

export const lastCreatedIssuesWidget: WidgetDefinition = {
  type: 'projects.last-created-issues',
  title: 'lastCreatedIssues.title',
  i18n: PROJECTS_WIDGETS_I18N,
  icon: 'playlist_add',
  size: { w: 6, h: 5 },
  minSize: { w: 5, h: 4 },
  config: {},
  load: () => import('./last-created-issues').then(m => m.LastCreatedIssues),
  loadSettings: () =>
    import('./last-created-issues-settings').then(
      m => m.LastCreatedIssuesSettings
    ),
};
