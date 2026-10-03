import { OVERLAY_DEFAULT_CONFIG } from '@angular/cdk/overlay';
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
import { provideRouter, TitleStrategy } from '@angular/router';
import { processErrorMapper, queryErrorMapper } from '@eam-js/backend/api';
import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '@eam-js/components/dialog';
import { provideToast } from '@eam-js/components/toast';
import { provideAuth } from '@eam-js/core/auth';
import { AppTitleStrategy, provideCore } from '@eam-js/core/common';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@eam-js/core/environment-config';
import { provideHttp, provideHttpErrorMappers } from '@eam-js/core/http';
import { I18nLoader, provideI18n } from '@eam-js/core/i18n';
import { provideL10n } from '@eam-js/core/l10n';
import { LoggingLevel, provideLogging } from '@eam-js/core/logging';
import { enUS } from '@eam-js/core/time';
import { appRoutes } from './app.routes';

export function provideApp(config: EnvironmentConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideEnvironmentConfig(config),
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideLogging({
      level: config.loggerLevel || LoggingLevel.TRACE,
      details: config.loggerDetails || false,
    }),
    provideCore(),
    provideHttp({
      // TODO: adapt
      apiGateway: config.apiUrl,
      apiUrl: config.apiUrl,
      batchesUrl: config.batchesUrl,
      queryClient: {
        retry: config.queryClient?.retry,
        refetchOnWindowFocus: config.queryClient?.refetchOnWindowFocus,
      },
    }),
    provideHttpErrorMappers(processErrorMapper, queryErrorMapper),
    provideAuth({
      iamServer: config.auth.iamServer,
      clientId: config.auth.clientId,
      realm: config.auth.realm,
      forceLogin: config.auth.forceLogin,
      requireHttps: config.auth.requireHttps,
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
    provideL10n({
      langToLocaleMapping: { en: 'en-US', de: 'de-DE' },
      defaultLocale: 'en-US',
    }),
    provideToast(),
    provideRouter(appRoutes),
    { provide: TitleStrategy, useExisting: AppTitleStrategy },
    { provide: MAT_DATE_LOCALE, useValue: enUS },
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: { appearance: 'outline' },
    },
    {
      provide: DATE_PIPE_DEFAULT_OPTIONS,
      useValue: { dateFormat: 'yyyy-MM-dd HH:mm:ss' },
    },
    {
      provide: OVERLAY_DEFAULT_CONFIG,
      useValue: {
        usePopover: false,
      },
    },
    DEFAULT_DIALOG_CONFIG_PROVIDER,
  ]);
}
