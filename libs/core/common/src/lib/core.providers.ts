import {
  EnvironmentProviders,
  ErrorHandler,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { CustomErrorHandler } from './errors/custom-error-handler';
import { SettingsInitializer } from './state/settings/settings.initializer';

export function provideCore(): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: ErrorHandler,
      useClass: CustomErrorHandler,
    },
    provideAppInitializer(() => {
      inject(SettingsInitializer).init();
    }),
  ]);
}
