import { DATE_PIPE_DEFAULT_OPTIONS } from '@angular/common';
import {
  EnvironmentProviders,
  inject,
  isDevMode,
  provideExperimentalZonelessChangeDetection,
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
import { provideToast } from '@eam-js/components/toast';
import { AppTitleStrategy, provideCore } from '@eam-js/core';
import { provideAuth } from '@eam-js/core/auth';
import { ENVIRONMENT_CONFIG } from '@eam-js/core/environment-config';
import { API_URL, BATCHES_URL } from '@eam-js/core/http';
import { LoggingLevel, provideLogging } from '@eam-js/core/logging';
import { provideTransloco } from '@jsverse/transloco';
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
  provideExperimentalZonelessChangeDetection(),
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
