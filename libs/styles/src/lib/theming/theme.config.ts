import { InjectionToken } from '@angular/core';
import { BUILT_IN_THEMES } from './presets/themes';
import { ThemePreset } from './tokens';

export interface ThemeDefinition {
  readonly name: string;
  readonly displayName: string;
  readonly preset: ThemePreset;
  /** Offered as night theme in the appearance settings. */
  readonly isDark?: boolean;
}

export interface ThemeConfig {
  readonly themes: ThemeDefinition[];
  /** Name of the theme applied initially. */
  readonly defaultTheme: string;
  /** Selector that activates the dark color scheme, `.dark` by default. */
  readonly darkModeSelector?: string;
}

/** Defaults to the built-in themes with rose-red as default theme. */
export const THEME_CONFIG = new InjectionToken<ThemeConfig>('THEME_CONFIG', {
  factory: () => ({ themes: BUILT_IN_THEMES, defaultTheme: 'rose-red' }),
});
