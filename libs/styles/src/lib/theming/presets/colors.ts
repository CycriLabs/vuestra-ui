import { mergeOverrides } from '../define-preset';
import { PaletteName } from '../palettes';
import { PresetOverride } from '../tokens';

/**
 * Colors a preset with a primary palette and a secondary palette. The base
 * preset picks the shades from the scales: the 700 shade as primary fill,
 * the 400 shade as primary text and the 500 shade as focus ring in dark mode.
 */
export function brandColors(
  primary: PaletteName,
  secondary: PaletteName,
  secondaryShade: 100 | 200 = 100
): PresetOverride {
  return mergeOverrides(secondaryColors(secondary, secondaryShade), {
    semantic: { primary: `{${primary}}` },
  });
}

/**
 * Colors a preset's secondary color with a palette. The base preset uses a
 * light shade with its 800 shade as text in light mode and its 900 shade
 * with its 100 shade as text in dark mode, so it doesn't glare on the dark
 * page; `lightShade` picks the light shade.
 */
export function secondaryColors(
  secondary: PaletteName,
  lightShade: 100 | 200 = 100
): PresetOverride {
  return {
    semantic: {
      secondary: `{${secondary}}`,
      colorScheme: { light: { secondary: `{secondary.${lightShade}}` } },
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
          // a bit darker than the 500 shade, so it reaches 4.5:1 on muted
          mutedForeground: `color-mix(in oklab, ${shade(500)} 70%, ${shade(600)})`,
          card: '{white}',
          cardForeground: shade(950),
          border: shade(200),
          // 3:1 against the page, cards and muted areas
          input: `color-mix(in oklab, ${shade(400)}, ${shade(500)})`,
        },
        dark: {
          background: shade(950),
          foreground: shade(50),
          muted: shade(800),
          mutedForeground: shade(400),
          card: shade(900),
          cardForeground: shade(50),
          border: 'oklch(1 0 0 / 10%)',
          input: 'oklch(1 0 0 / 40%)',
        },
      },
    },
  };
}
