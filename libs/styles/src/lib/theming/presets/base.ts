import { roleColors, RoleColorOptions } from '../color/roles';
import { COMPONENT_TOKENS } from '../component-tokens';
import { PALETTES } from '../palettes';
import { ThemePreset } from '../tokens';

/** Hues of the Berry & Plum theme, the base every other theme derives from. */
export const BERRY_PLUM: RoleColorOptions = {
  primary: { hue: 345, chroma: 0.19 },
  secondary: { hue: 318, chroma: 0.13 },
  neutralHue: 345,
  info: { hue: 235, chroma: 0.14 },
};

const { scales, colorScheme } = roleColors(BERRY_PLUM);

/**
 * The complete base preset every theme derives from: the Berry & Plum
 * colors built by `roleColors()`, Tailwind's default radius and spacing, and
 * Inter as font.
 */
export const BasePreset: ThemePreset = {
  primitive: {
    ...PALETTES,
    black: '#000',
    white: '#fff',
  },
  semantic: {
    ...scales,
    radius: '0.5rem',
    spacing: '0.25rem',
    font: {
      sans: 'InterVariable, sans-serif',
    },
    colorScheme,
  },
  components: COMPONENT_TOKENS,
};
