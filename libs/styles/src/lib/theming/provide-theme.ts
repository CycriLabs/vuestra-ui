import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { AppearanceService } from './appearance.service';
import { THEME_CONFIG, ThemeConfig } from './theme.config';

/**
 * Registers the available themes and applies the theme and color scheme chosen
 * by the user, or the default theme, before the first render.
 */
export function provideTheme(config: ThemeConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: THEME_CONFIG, useValue: config },
    provideAppInitializer(() => {
      inject(AppearanceService);
    }),
  ]);
}
