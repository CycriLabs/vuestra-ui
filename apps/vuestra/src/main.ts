import {
  ApplicationConfig,
  EnvironmentProviders,
  Provider,
} from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { EnvironmentConfigService } from '@vuestra/core/environment-config';
import { AppShell } from './app/app-shell/app-shell';
import { provideApp } from './app/app.config';

const createAppConfig: (
  ...providers: Array<Provider | EnvironmentProviders>
) => ApplicationConfig = (...providers) => ({
  providers: [providers],
});

/**
 * The configuration is loaded before the actual angular application is
 * bootstrapped, because using APP_INITIALIZER to load the configuration
 * is not working as NGRX effects are bootstrapped to early. See the discussion
 * on https://github.com/ngrx/platform/issues/931. In addition, it is necessary
 * to always make sure that services are not bootstrapped to early and do not
 * interfere with the implementation of the ConfigService.
 */
EnvironmentConfigService.fetch().then(config => {
  bootstrapApplication(AppShell, createAppConfig(provideApp(config))).catch(
    err =>
      // eslint-disable-next-line no-console
      console.error(err)
  );
});
