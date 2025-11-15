import { DATE_PIPE_DEFAULT_OPTIONS } from '@angular/common';
import {
  EnvironmentProviders,
  isDevMode,
  makeEnvironmentProviders,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import {
  provideRouter,
  RouterFeatures,
  TitleStrategy,
  withViewTransitions,
} from '@angular/router';
import { provideToast } from '@eam-js/components/toast';
import { provideAuth } from '@eam-js/core/auth';
import { AppTitleStrategy, provideCore } from '@eam-js/core/common';
import {
  ENVIRONMENT_CONFIG,
  EnvironmentConfig,
} from '@eam-js/core/environment-config';
import { provideHttp } from '@eam-js/core/http';
import { I18nLoader, provideI18n } from '@eam-js/core/i18n';
import { LoggingLevel, provideLogging } from '@eam-js/core/logging';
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
const routerFeatures: RouterFeatures[] = [];
if (!prefersReducedMotion) {
  routerFeatures.push(withViewTransitions());
}

export function provideApp(config: EnvironmentConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: ENVIRONMENT_CONFIG, useValue: config },
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    animationsProvider,
    provideLogging({
      level: config.loggerLevel || LoggingLevel.TRACE,
      details: config.loggerDetails || false,
    }),
    provideCore(),
    provideHttp({
      apiUrl: config.apiUrl,
      batchesUrl: config.batchesUrl,
      queryClient: {
        retry: config.queryClient?.retry,
        refetchOnWindowFocus: config.queryClient?.refetchOnWindowFocus,
      },
    }),
    provideAuth({
      issuer: config.authUrl,
      clientId: 'eam-js',
      realm: 'default',
      forceLogin: false,
      resourceServer: {
        allowedUrls: [config.apiUrl, config.batchesUrl],
        sendAccessToken: true,
      },
      showDebugInformation: isDevMode(),
      postLogoutPathname: 'customers',
    }),
    provideI18n({
      config: {
        availableLangs: config.languages || ['en', 'de'],
        defaultLang: config.defaultLanguage || 'en',
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: I18nLoader,
    }),
    provideToast(),
    provideRouter(appRoutes, ...routerFeatures),
    { provide: TitleStrategy, useClass: AppTitleStrategy },
    { provide: MAT_DATE_LOCALE, useValue: enUS },
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: { appearance: 'outline' },
    },
    {
      provide: DATE_PIPE_DEFAULT_OPTIONS,
      useValue: { dateFormat: 'yyyy-MM-dd HH:mm:ss' },
    },
  ]);
}
