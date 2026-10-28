import { definePreset } from '../define-preset';
import { PaletteName } from '../palettes';
import type { ThemeDefinition } from '../theme.config';
import { PresetOverride } from '../tokens';
import { BasePreset } from './base';

/**
 * Colors a preset with a primary palette (its 700 shade as primary color)
 * and a secondary palette.
 */
function brandColors(
  primary: PaletteName,
  secondary: PaletteName,
  secondaryShade: 100 | 200
): PresetOverride {
  const scheme = {
    primary: `{${primary}.700}`,
    secondary: `{${secondary}.${secondaryShade}}`,
    secondaryForeground: `{${secondary}.700}`,
  };
  return {
    semantic: {
      primary: `{${primary}}`,
      secondary: `{${secondary}}`,
      colorScheme: { light: scheme, dark: scheme },
    },
  };
}

export const RoseRed = BasePreset;
export const AzureBlue = definePreset(
  BasePreset,
  brandColors('sky', 'blue', 100)
);
export const CyanOrange = definePreset(
  BasePreset,
  brandColors('cyan', 'orange', 200)
);
export const MagentaViolet = definePreset(
  BasePreset,
  brandColors('fuchsia', 'violet', 200)
);

export const BUILT_IN_THEMES: ThemeDefinition[] = [
  { name: 'azure-blue', displayName: 'Azure & Blue', preset: AzureBlue },
  {
    name: 'cyan-orange',
    displayName: 'Cyan & Orange',
    preset: CyanOrange,
    isDark: true,
  },
  {
    name: 'magenta-violet',
    displayName: 'Magenta & Violet',
    preset: MagentaViolet,
    isDark: true,
  },
  { name: 'rose-red', displayName: 'Rose & Red', preset: RoseRed },
];
