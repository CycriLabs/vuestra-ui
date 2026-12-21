import { provideI18nFeatureScope } from '@vuestra/core/i18n';

/** The translation scope of the projects feature. */
export const PROJECTS_I18N_SCOPE = 'projects';

export const loadProjectsTranslation = (lang: string) =>
  import(`../i18n/${lang}.json`);

export function provideProjectsI18nScope() {
  return provideI18nFeatureScope(PROJECTS_I18N_SCOPE, loadProjectsTranslation);
}
