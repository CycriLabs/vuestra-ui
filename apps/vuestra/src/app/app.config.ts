import { OVERLAY_DEFAULT_CONFIG } from '@angular/cdk/overlay';
import {
  EnvironmentProviders,
  inject,
  isDevMode,
  makeEnvironmentProviders,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import {
  provideRouter,
  TitleStrategy,
  withRouterConfig,
} from '@angular/router';
import { processErrorMapper, queryErrorMapper } from '@vuestra/backend/api';
import { DEFAULT_DIALOG_CONFIG_PROVIDER } from '@vuestra/components/dialog';
import { TABLE_SETTINGS_USER } from '@vuestra/components/table-settings';
import { provideToast, ToastService } from '@vuestra/components/toast';
import { AuthService, provideAuth } from '@vuestra/core/auth';
import { AppTitleStrategy, provideCore } from '@vuestra/core/common';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import {
  provideHttp,
  provideHttpErrorMappers,
  provideMutationNotifier,
} from '@vuestra/core/http';
import { I18nLoader, provideI18n } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { LoggingLevel, provideLogging } from '@vuestra/core/logging';
import { BUILT_IN_THEMES, provideTheme } from '@vuestra/styles';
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
    provideTheme({ themes: BUILT_IN_THEMES, defaultTheme: 'rose-red' }),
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
      postLogoutPathname: 'home',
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
    provideMutationNotifier(ToastService),
    provideRouter(
      appRoutes,
      // A guard that keeps the page restores the history. By default, the back
      // button would lose an entry each time, and finally leave without asking.
      withRouterConfig({ canceledNavigationResolution: 'computed' })
    ),
    { provide: TitleStrategy, useExisting: AppTitleStrategy },
    {
      provide: OVERLAY_DEFAULT_CONFIG,
      useValue: {
        usePopover: false,
      },
    },
    DEFAULT_DIALOG_CONFIG_PROVIDER,
    // the columns chosen in tables are kept per user
    {
      provide: TABLE_SETTINGS_USER,
      useFactory: () => {
        const auth = inject(AuthService);
        return () => auth.user()?.id ?? '';
      },
    },
  ]);
}
