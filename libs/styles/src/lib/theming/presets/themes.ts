import { definePreset } from '../define-preset';
import type { ThemeDefinition } from '../theme.config';
import { BasePreset } from './base';
import { brandColors } from './colors';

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
