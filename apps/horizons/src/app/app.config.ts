import {
  ApplicationConfig,
  isDevMode,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import {
  provideClientHydration,
  withEventReplay,
  withNoIncrementalHydration,
} from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideToast } from '@eam-js/components/toast';
import { I18nLoader, provideI18n } from '@eam-js/core/i18n';
import { provideL10n } from '@eam-js/core/l10n';
import { provideLogging } from '@eam-js/core/logging';
import { enUS } from '@eam-js/core/time';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideClientHydration(withEventReplay(), withNoIncrementalHydration()),
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideLogging(),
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
    { provide: MAT_DATE_LOCALE, useValue: enUS },
  ],
};
