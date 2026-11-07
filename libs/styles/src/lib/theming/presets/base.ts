import { COMPONENT_TOKENS } from '../component-tokens';
import { PALETTES } from '../palettes';
import { ColorSchemeTokens, ThemePreset } from '../tokens';

const STATUS: Pick<
  ColorSchemeTokens,
  | 'success'
  | 'successForeground'
  | 'warning'
  | 'warningForeground'
  | 'destructive'
  | 'destructiveForeground'
  | 'info'
  | 'infoForeground'
  | 'successText'
  | 'warningText'
  | 'destructiveText'
  | 'infoText'
> = {
  success: '{success.700}',
  successForeground: '{white}',
  warning: '{warning.500}',
  // white reads only 2.9:1 on orange-500
  warningForeground: '{warning.950}',
  destructive: '{destructive.700}',
  destructiveForeground: '{white}',
  info: '{info.700}',
  infoForeground: '{white}',
  // text on the page; the fills (500/700) are too light or too dark for it
  successText: '{success.700}',
  warningText: '{warning.700}',
  destructiveText: '{destructive.700}',
  infoText: '{info.700}',
};

/** Status text on the dark page. */
const STATUS_TEXT_DARK: Pick<
  ColorSchemeTokens,
  'successText' | 'warningText' | 'destructiveText' | 'infoText'
> = {
  successText: '{success.400}',
  warningText: '{warning.400}',
  destructiveText: '{destructive.400}',
  infoText: '{info.400}',
};

/**
 * The complete base preset every theme derives from, with the rose-red
 * colors and Tailwind's default radius, spacing and Inter as font.
 */
export const BasePreset: ThemePreset = {
  primitive: {
    ...PALETTES,
    black: '#000',
    white: '#fff',
  },
  semantic: {
    primary: '{pink}',
    secondary: '{pink}',
    success: '{emerald}',
    warning: '{orange}',
    destructive: '{red}',
    info: '{blue}',
    radius: '0.5rem',
    spacing: '0.25rem',
    font: {
      sans: 'InterVariable, sans-serif',
    },
    colorScheme: {
      light: {
        background: 'oklch(100% 0 0)',
        foreground: 'oklch(14.5% 0 0)',
        primary: '{primary.700}',
        primaryForeground: '{white}',
        primaryText: '{primary}',
        secondary: '{secondary.100}',
        secondaryForeground: '{secondary.800}',
        secondaryText: '{secondary.700}',
        muted: '{neutral.100}',
        // a bit darker than the 500 shade, so it reaches 4.5:1 on muted
        mutedForeground:
          'color-mix(in oklab, {neutral.500} 70%, {neutral.600})',
        accent: '{muted}',
        accentForeground: '{foreground}',
        card: 'oklch(1 0 0)',
        cardForeground: 'oklch(0.145 0 0)',
        popover: '{card}',
        popoverForeground: '{cardForeground}',
        border: 'oklch(0.922 0 0)',
        // 3:1 against the page, cards and muted areas
        input: 'color-mix(in oklab, {neutral.400}, {neutral.500})',
        ring: '{primary}',
        ...STATUS,
      },
      dark: {
        background: 'oklch(14.5% 0 0)',
        foreground: 'oklch(98.5% 0 0)',
        primary: '{primary.700}',
        primaryForeground: '{white}',
        // the 700 fill reads only about 3.4:1 as text on the dark page
        primaryText: '{primary.400}',
        // a dark shade with light text; the light one glares on a dark page
        secondary: '{secondary.900}',
        secondaryForeground: '{secondary.100}',
        secondaryText: '{secondary.300}',
        muted: 'oklch(0.269 0 0)',
        mutedForeground: 'oklch(0.708 0 0)',
        accent: '{muted}',
        accentForeground: '{foreground}',
        card: 'oklch(0.205 0 0)',
        cardForeground: 'oklch(0.985 0 0)',
        popover: '{card}',
        popoverForeground: '{cardForeground}',
        border: 'oklch(1 0 0 / 10%)',
        // 3:1 against the page, cards and muted areas
        input: 'oklch(1 0 0 / 40%)',
        ring: '{primary.500}',
        ...STATUS,
        ...STATUS_TEXT_DARK,
        destructive: '{destructive.600}',
      },
    },
  },
  components: COMPONENT_TOKENS,
};
