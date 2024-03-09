import {
  ApplicationConfig,
  EnvironmentProviders,
  Provider,
} from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { APP_CONFIG, ConfigService } from '@eam-js/core';
import { AppShellComponent } from './app/app-shell/app-shell.component';
import { appProviders } from './app/app.config';

const createAppConfig: (
  ...providers: Array<Provider | EnvironmentProviders>
) => ApplicationConfig = (...providers) => ({
  providers: [providers],
});

/**
 * The configuration is loaded before the acutal angular application is
 * bootstrapped, because using APP_INITIALIZER to load the configuration
 * is not working as NGRX effects are bootstrapped to early. See the discussion
 * on https://github.com/ngrx/platform/issues/931. In addtion, it is necessary
 * to always make sure that services are not bootstrapped to early and do not
 * interface with the implementation of the ConfigService.
 */
ConfigService.loadConfig().then(config => {
  bootstrapApplication(
    AppShellComponent,
    createAppConfig({ provide: APP_CONFIG, useValue: config }, appProviders)
  ).catch(err => console.error(err));
});
