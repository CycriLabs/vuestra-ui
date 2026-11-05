import { Provider } from '@angular/core';
import { injectEnvironmentConfig } from '@vuestra/core/environment-config';
import { Translation, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { loaderFactory } from './inline-loader-factory';

export function provideI18nScope(
  scope: string,
  fileLoader: (lang: string) => Promise<Translation>
): Provider {
  return {
    provide: TRANSLOCO_SCOPE,
    useFactory: () => {
      const config = injectEnvironmentConfig();
      return {
        scope,
        loader: loaderFactory(config().languages, fileLoader),
      };
    },
    multi: true,
  };
}
