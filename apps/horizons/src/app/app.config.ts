import {
  ApplicationConfig,
  isDevMode,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import {
  provideClientHydration,
  withEventReplay,
  withNoIncrementalHydration,
} from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideToast } from '@vuestra/components/toast';
import { I18nLoader, provideI18n } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { provideLogging } from '@vuestra/core/logging';
import { BUILT_IN_THEMES, provideTheme } from '@vuestra/styles';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideClientHydration(withEventReplay(), withNoIncrementalHydration()),
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideLogging(),
    provideTheme({ themes: BUILT_IN_THEMES, defaultTheme: 'rose-red' }),
    provideToast(),
    provideI18n({
      config: {
        availableLangs: ['en-US'],
        defaultLang: 'en-US',
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: I18nLoader,
    }),
    provideL10n({ defaultLocale: 'en-US' }),
    provideRouter(
      appRoutes,
      withInMemoryScrolling({
        anchorScrolling: 'enabled',
        scrollPositionRestoration: 'enabled',
      })
    ),
  ],
};
