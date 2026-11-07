import { RoleColorOptions, roleTheme } from '../color/roles';
import { definePreset } from '../define-preset';
import type { ThemeDefinition } from '../theme.config';
import { BasePreset, BERRY_PLUM } from './base';

/**
 * The hues of the built-in themes. Each pairs two colors of one family and
 * keeps clear of the status hues (green 152, amber 72, red 25); info moves
 * per theme so it never looks like primary.
 */
export const THEME_HUES = {
  azureIndigo: {
    primary: { hue: 248, chroma: 0.17 },
    secondary: { hue: 272, chroma: 0.14 },
    neutralHue: 250,
    info: { hue: 205, chroma: 0.14 },
  },
  tealOcean: {
    primary: { hue: 200, chroma: 0.13 },
    secondary: { hue: 228, chroma: 0.12 },
    neutralHue: 210,
    info: { hue: 268, chroma: 0.14 },
  },
  violetOrchid: {
    primary: { hue: 295, chroma: 0.2 },
    secondary: { hue: 322, chroma: 0.15 },
    neutralHue: 300,
    info: { hue: 232, chroma: 0.14 },
  },
  berryPlum: BERRY_PLUM,
} satisfies Record<string, RoleColorOptions>;

export const RoseRed = BasePreset;
export const AzureBlue = definePreset(
  BasePreset,
  roleTheme(THEME_HUES.azureIndigo)
);
export const CyanOrange = definePreset(
  BasePreset,
  roleTheme(THEME_HUES.tealOcean)
);
export const MagentaViolet = definePreset(
  BasePreset,
  roleTheme(THEME_HUES.violetOrchid)
);

/**
 * The theme names (ids) are kept from the earlier palettes, since apps
 * store them; only the display names follow the new colors.
 */
export const BUILT_IN_THEMES: ThemeDefinition[] = [
  { name: 'azure-blue', displayName: 'Azure & Indigo', preset: AzureBlue },
  { name: 'cyan-orange', displayName: 'Teal & Ocean', preset: CyanOrange },
  {
    name: 'magenta-violet',
    displayName: 'Violet & Orchid',
    preset: MagentaViolet,
  },
  { name: 'rose-red', displayName: 'Berry & Plum', preset: RoseRed },
];
