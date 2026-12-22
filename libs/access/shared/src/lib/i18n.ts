import { provideI18nFeatureScope } from '@vuestra/core/i18n';

/** The translation scope of the access components. */
export function provideAccessI18nScope() {
  return provideI18nFeatureScope(
    'access',
    lang => import(`../i18n/${lang}.json`)
  );
}
