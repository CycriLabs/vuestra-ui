import { PresetOverride } from '../tokens';

/** Partial presets to merge into a preset with `definePreset`. */

export const RADIUS_PRESETS = {
  none: { semantic: { radius: '0' } },
  sm: { semantic: { radius: '0.25rem' } },
  md: { semantic: { radius: '0.5rem' } },
  lg: { semantic: { radius: '0.75rem' } },
  full: { semantic: { radius: '9999px' } },
} satisfies Record<string, PresetOverride>;

export const DENSITY_PRESETS = {
  compact: { semantic: { spacing: '0.2rem' } },
  default: { semantic: { spacing: '0.25rem' } },
  comfortable: { semantic: { spacing: '0.3rem' } },
} satisfies Record<string, PresetOverride>;

export const FONT_PRESETS = {
  inter: { semantic: { font: { sans: 'InterVariable, sans-serif' } } },
  system: {
    semantic: {
      font: { sans: 'ui-sans-serif, system-ui, sans-serif' },
    },
  },
} satisfies Record<string, PresetOverride>;

export type RadiusPreset = keyof typeof RADIUS_PRESETS;
export type DensityPreset = keyof typeof DENSITY_PRESETS;
export type FontPreset = keyof typeof FONT_PRESETS;
