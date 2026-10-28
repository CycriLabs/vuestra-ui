import { PaletteName } from '../palettes';
import { PresetOverride } from '../tokens';

/**
 * Colors a preset with a primary palette (its 700 shade as primary color)
 * and a secondary palette.
 */
export function brandColors(
  primary: PaletteName,
  secondary: PaletteName,
  secondaryShade: 100 | 200 = 200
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

/**
 * Derives the background, text, muted, card, border and input colors of
 * both color schemes from a gray palette such as neutral, slate or stone.
 */
export function surfaceColors(palette: PaletteName): PresetOverride {
  const shade = (value: number) => `{${palette}.${value}}`;
  return {
    semantic: {
      colorScheme: {
        light: {
          background: '{white}',
          foreground: shade(950),
          muted: shade(100),
          mutedForeground: shade(500),
          card: '{white}',
          cardForeground: shade(950),
          border: shade(200),
          input: shade(200),
        },
        dark: {
          background: shade(950),
          foreground: shade(50),
          muted: shade(800),
          mutedForeground: shade(400),
          card: shade(900),
          cardForeground: shade(50),
          border: 'oklch(1 0 0 / 10%)',
          input: 'oklch(1 0 0 / 15%)',
        },
      },
    },
  };
}
