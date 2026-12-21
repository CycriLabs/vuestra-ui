import { inject, Provider } from '@angular/core';
import { injectEnvironmentConfig } from '@vuestra/core/environment-config';
import {
  Translation,
  TRANSLOCO_SCOPE,
  TranslocoService,
} from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';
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

/**
 * Loads the translations of a feature scope for the active language, e.g.
 * before opening a dialog of the feature outside its routes, whose code
 * translates while it is created. Must be called in an injection context.
 */
export function loadI18nScope(
  scope: string,
  fileLoader: (lang: string) => Promise<Translation>
): Promise<void> {
  const transloco = inject(TranslocoService);
  // keyed by scope and language, as the transloco directive does
  const inlineLoader = loaderFactory(
    injectEnvironmentConfig()().languages.map(lang => `${scope}/${lang}`),
    path => fileLoader(path.slice(scope.length + 1))
  );
  return firstValueFrom(
    transloco.load(`${scope}/${transloco.getActiveLang()}`, { inlineLoader })
  ).then(() => undefined);
}
