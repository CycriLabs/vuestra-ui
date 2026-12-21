export {
  TRANSLOCO_CONFIG as I18N_CONFIG,
  TRANSLOCO_SCOPE as I18N_SCOPE,
  translocoConfig as i18nConfig,
  provideTransloco as provideI18n,
  provideTranslocoScope as provideI18nScope,
  translate,
  translateObjectSignal,
  translateSignal,
  TranslocoDirective,
  TranslocoPipe,
  TranslocoService,
  TranslocoTestingModule,
} from '@jsverse/transloco';
export { I18nLoader } from './i18n-loader';
export { loaderFactory as i18nLoaderFactory } from './inline-loader-factory';
export {
  loadI18nScope,
  provideI18nScope as provideI18nFeatureScope,
} from './providers';
