import { definePreset } from '../define-preset';
import type { ThemeDefinition } from '../theme.config';
import { BasePreset } from './base';
import { brandColors, surfaceColors } from './colors';

/**
 * Each theme uses one brand palette (primary, and its light shades as
 * secondary) and one gray palette for the surfaces.
 */
export const RoseRed = definePreset(BasePreset, surfaceColors('taupe'));
export const AzureBlue = definePreset(
  BasePreset,
  brandColors('blue', 'blue'),
  surfaceColors('slate'),
  // the default info blue would look exactly like primary
  { semantic: { info: '{cyan}' } }
);
export const CyanOrange = definePreset(
  BasePreset,
  brandColors('teal', 'teal'),
  surfaceColors('stone')
);
export const MagentaViolet = definePreset(
  BasePreset,
  brandColors('violet', 'violet'),
  surfaceColors('mauve')
);

/** The names (ids) are kept, since apps store them. */
export const BUILT_IN_THEMES: ThemeDefinition[] = [
  { name: 'azure-blue', displayName: 'Blue & Slate', preset: AzureBlue },
  { name: 'cyan-orange', displayName: 'Teal & Stone', preset: CyanOrange },
  {
    name: 'magenta-violet',
    displayName: 'Violet & Mauve',
    preset: MagentaViolet,
  },
  { name: 'rose-red', displayName: 'Pink & Taupe', preset: RoseRed },
];
