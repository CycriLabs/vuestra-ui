import { DATE_PIPE_DEFAULT_OPTIONS } from '@angular/common';
import { ApplicationConfig, isDevMode } from '@angular/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { provideClientHydration } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { TitleStrategy, provideRouter } from '@angular/router';
import { provideAuth } from '@eam-js/auth/data-access';
import { API_CONTEXT, BASE_URI } from '@eam-js/common/http';
import { provideLogging } from '@eam-js/common/logging';
import { AppTitleStrategy, provideCore } from '@eam-js/core';
import { provideTransloco } from '@ngneat/transloco';
import { environment } from '../environments/environment';
import { appRoutes } from './app.routes';
import { TranslocoHttpLoader } from './transloco-loader';

export const appConfig: ApplicationConfig = {
  providers: [
    provideClientHydration(),
    provideAnimationsAsync(),
    provideLogging({
      level: environment.loggerLevel,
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

    provideRouter(appRoutes),
    { provide: TitleStrategy, useClass: AppTitleStrategy },
    {
      provide: BASE_URI,
      useValue: environment.baseUrlRest ?? '',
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
  ],
};

// TODO:
// These parts were included in the app-module:
/**
 *     ErrorsModule,
    // TODO: check if this can be moved to modules needing it
    ToastModule,
    // TODO: should be in lazy loaded modules, but not working for the momement
    // see https://github.com/ng-select/ng-select/issues/1464 for details
    SelectModule,
 */
