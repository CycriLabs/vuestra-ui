import { mergeOverrides } from '../define-preset';
import { PaletteName } from '../palettes';
import { PresetOverride } from '../tokens';

/**
 * Colors a preset with a primary palette (its 700 shade as primary color)
 * and a secondary palette, mapping the role tokens to fixed shades. For
 * colors tuned to the readability targets, use `roleTheme()` instead.
 */
export function brandColors(
  primary: PaletteName,
  secondary: PaletteName,
  secondaryShade: 100 | 200 = 200
): PresetOverride {
  const shade = (value: number) => `{${primary}.${value}}`;
  return mergeOverrides(secondaryColors(secondary, secondaryShade), {
    semantic: {
      primary: `{${primary}}`,
      colorScheme: {
        light: {
          primary: shade(700),
          primaryText: shade(700),
          primarySoft: shade(50),
          primarySoftForeground: shade(900),
          primarySoftBorder: shade(200),
          selected: shade(50),
        },
        dark: {
          primary: shade(700),
          // the 700 fill reads too dark as text on the dark page
          primaryText: shade(300),
          primarySoft: shade(900),
          primarySoftForeground: shade(100),
          primarySoftBorder: shade(800),
          selected: shade(950),
        },
      },
    },
  });
}

/**
 * Colors a preset's secondary color with a palette: a light shade with its
 * 700 shade as text in light mode, its 900 shade with its 100 shade as text
 * in dark mode, so it doesn't glare on the dark page. Secondary text on the
 * page (`text-secondary`) uses the 700 shade in light and the 300 shade in
 * dark mode.
 */
export function secondaryColors(
  secondary: PaletteName,
  lightShade: 100 | 200 = 200
): PresetOverride {
  const shade = (value: number) => `{${secondary}.${value}}`;
  return {
    semantic: {
      secondary: `{${secondary}}`,
      colorScheme: {
        light: {
          secondary: shade(lightShade),
          secondaryForeground: shade(700),
          secondaryText: shade(700),
          secondarySoftBorder: shade(300),
        },
        dark: {
          secondary: shade(900),
          secondaryForeground: shade(100),
          secondaryText: shade(300),
          secondarySoftBorder: shade(800),
        },
      },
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
