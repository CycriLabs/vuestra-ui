import { EnvironmentProviders } from '@angular/core';
import {
  provideTranslocoLocale,
  provideTranslocoNumberTransformer,
} from '@jsverse/transloco-locale';
import { LenientNumberTransformer } from './number-transformer';

export function provideL10n(
  config?: Parameters<typeof provideTranslocoLocale>[0]
): EnvironmentProviders[] {
  return [
    ...provideTranslocoLocale(config),
    provideTranslocoNumberTransformer(LenientNumberTransformer),
  ];
}
