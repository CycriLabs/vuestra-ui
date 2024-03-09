import { DATE_PIPE_DEFAULT_OPTIONS } from '@angular/common';
import {
  ApplicationConfig,
  EnvironmentProviders,
  Provider,
  inject,
  isDevMode,
} from '@angular/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { TitleStrategy, provideRouter } from '@angular/router';
import { provideAuth } from '@eam-js/auth/data-access';
import { API_CONTEXT, BASE_URI } from '@eam-js/common/http';
import { LoggingLevel, provideLogging } from '@eam-js/common/logging';
import { provideToast } from '@eam-js/components/toast';
import { APP_CONFIG, AppTitleStrategy, provideCore } from '@eam-js/core';
import { provideTransloco } from '@ngneat/transloco';
import { environment } from '../environments/environment';
import { appRoutes } from './app.routes';
import { TranslocoHttpLoader } from './transloco-loader';

export const appProviders: Array<Provider | EnvironmentProviders> = [
  provideAnimationsAsync(),
  provideLogging({
    // TODO: should be set via config
    level: LoggingLevel.trace,
    details: !environment.production,
  }),
  provideCore(),
  provideAuth(),
  provideTransloco({
    config: {
      availableLangs: ['en', 'de'],
      defaultLang: 'en',
      reRenderOnLangChange: true,
      prodMode: !isDevMode(),
    },
    loader: TranslocoHttpLoader,
  }),
  provideToast(),
  provideRouter(appRoutes),
  { provide: TitleStrategy, useClass: AppTitleStrategy },
  {
    provide: BASE_URI,
    useFactory: () => inject(APP_CONFIG).baseUrlRest,
  },
  {
    provide: API_CONTEXT,
    useValue: '',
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

// TODO:
// These parts were included in the app-module:
/**
 *     ErrorsModule,
    // TODO: should be in lazy loaded modules, but not working for the momement
    // see https://github.com/ng-select/ng-select/issues/1464 for details
    SelectModule,
 */

export const createAppConfig: () => ApplicationConfig = () => ({
  providers: [...appProviders],
});
