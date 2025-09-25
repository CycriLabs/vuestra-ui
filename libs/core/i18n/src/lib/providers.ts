import { Provider } from '@angular/core';
import {
  ENVIRONMENT_CONFIG,
  EnvironmentConfig,
} from '@eam-js/core/environment-config';
import { Translation, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { loaderFactory } from './inline-loader-factory';

export function provideI18nScope(
  scope: string,
  fileLoader: (lang: string) => Promise<Translation>
): Provider {
  return {
    provide: TRANSLOCO_SCOPE,
    useFactory: (config: EnvironmentConfig) => ({
      scope,
      loader: loaderFactory(config.languages, fileLoader),
    }),
    multi: true,
    deps: [ENVIRONMENT_CONFIG],
  };
}
