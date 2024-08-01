import { DATE_PIPE_DEFAULT_OPTIONS } from '@angular/common';
import {
  EnvironmentProviders,
  inject,
  isDevMode,
  Provider,
} from '@angular/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import {
  provideRouter,
  TitleStrategy,
  withViewTransitions,
} from '@angular/router';
import { provideAuth } from '@eam-js/auth/data-access';
import { provideToast } from '@eam-js/components/toast';
import { AppTitleStrategy, provideCore } from '@eam-js/core';
import { ENVIRONMENT_CONFIG } from '@eam-js/core/environment-config';
import { API_CONTEXT, BASE_URI } from '@eam-js/core/http';
import { LoggingLevel, provideLogging } from '@eam-js/core/logging';
import { provideTransloco } from '@ngneat/transloco';
import { environment } from '../environments/environment';
import { appRoutes } from './app.routes';
import { TranslocoHttpLoader } from './transloco-loader';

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
  animationsProvider,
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
  provideRouter(appRoutes, ...routerFeatures),
  { provide: TitleStrategy, useClass: AppTitleStrategy },
  {
    provide: BASE_URI,
    useFactory: () => inject(ENVIRONMENT_CONFIG).baseUrlRest,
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
