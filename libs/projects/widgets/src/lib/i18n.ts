import { provideI18nFeatureScope } from '@vuestra/core/i18n';
import { WidgetI18n } from '@vuestra/dashboard/widgets';

/** The translation scope of the widgets, `projects` belongs to the pages. */
export const PROJECTS_WIDGETS_I18N: WidgetI18n = {
  scope: 'projectsWidgets',
  load: lang => import(`../i18n/${lang}.json`),
};

export function provideProjectsWidgetsI18nScope() {
  return provideI18nFeatureScope(
    PROJECTS_WIDGETS_I18N.scope,
    PROJECTS_WIDGETS_I18N.load
  );
}
