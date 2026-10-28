import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { THEME_CONFIG, ThemeConfig } from './theme.config';
import { ThemeService } from './theme.service';

/**
 * Registers the available themes and applies the default theme before the
 * first render.
 */
export function provideTheme(config: ThemeConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: THEME_CONFIG, useValue: config },
    provideAppInitializer(() => {
      inject(ThemeService);
    }),
  ]);
}
