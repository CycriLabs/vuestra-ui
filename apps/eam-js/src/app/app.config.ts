import { DATE_PIPE_DEFAULT_OPTIONS } from '@angular/common';
import {
  EnvironmentProviders,
  inject,
  isDevMode,
  Provider,
  provideZonelessChangeDetection,
} from '@angular/core';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import {
  provideRouter,
  TitleStrategy,
  withViewTransitions,
} from '@angular/router';
import { provideToast } from '@eam-js/components/toast';
import { AppTitleStrategy, provideCore } from '@eam-js/core';
import { provideAuth } from '@eam-js/core/auth';
import {
  ENVIRONMENT_CONFIG,
  EnvironmentConfig,
} from '@eam-js/core/environment-config';
import {
  API_URL,
  BATCHES_URL,
  QUERY_CLIENT,
  QueryClient,
} from '@eam-js/core/http';
import {
  I18N_CONFIG,
  i18nConfig,
  I18nLoader,
  provideI18n,
} from '@eam-js/core/i18n';
import {
  LoggingConfiguration,
  LoggingLevel,
  provideLogging,
} from '@eam-js/core/logging';
import { enUS } from '@eam-js/core/time';
import { appRoutes } from './app.routes';

// check if the user prefers reduced motion and disable animations accordingly
const prefersReducedMotion =
  typeof matchMedia === 'function'
    ? matchMedia('(prefers-reduced-motion)').matches
    : false;
const animationsProvider = prefersReducedMotion
  ? provideNoopAnimations()
  : provideAnimationsAsync();
const routerFeatures = [];
if (!prefersReducedMotion) {
  routerFeatures.push(withViewTransitions());
}

export const appProviders: Array<Provider | EnvironmentProviders> = [
  provideZonelessChangeDetection(),
  animationsProvider,
  { provide: MAT_DATE_LOCALE, useValue: enUS },
  provideLogging(),
  {
    provide: LoggingConfiguration,
    useFactory: (config: EnvironmentConfig) => ({
      level: config.loggerLevel || LoggingLevel.TRACE,
      details: config.loggerDetails || false,
    }),
    deps: [ENVIRONMENT_CONFIG],
  },
  {
    provide: QUERY_CLIENT,
    useFactory: (config: EnvironmentConfig) =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: config.queryClient?.retry ?? true,
            refetchOnWindowFocus:
              config.queryClient?.refetchOnWindowFocus ?? true,
          },
        },
      }),
    deps: [ENVIRONMENT_CONFIG],
  },
  provideCore(),
  provideAuth({
    clientId: 'eam-js',
    realm: 'default',
    forceLogin: false,
  }),
  provideI18n({
    config: {},
    loader: I18nLoader,
  }),
  {
    provide: I18N_CONFIG,
    useFactory: (config: EnvironmentConfig) =>
      i18nConfig({
        availableLangs: config.languages || ['en', 'de'],
        defaultLang: config.defaultLanguage || 'en',
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      }),
    deps: [ENVIRONMENT_CONFIG],
  },
  provideToast(),
  provideRouter(appRoutes, ...routerFeatures),
  { provide: TitleStrategy, useClass: AppTitleStrategy },
  {
    provide: API_URL,
    useFactory: () => inject(ENVIRONMENT_CONFIG).apiUrl,
  },
  {
    provide: BATCHES_URL,
    useFactory: () => inject(ENVIRONMENT_CONFIG).batchesUrl,
  },
  {
    provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
    useValue: { appearance: 'outline' },
  },
  {
    provide: DATE_PIPE_DEFAULT_OPTIONS,
    useValue: { dateFormat: 'yyyy-MM-dd HH:mm:ss' },
  },
];
