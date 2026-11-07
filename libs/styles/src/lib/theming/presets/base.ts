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
  success: '{emerald.700}',
  successForeground: '{white}',
  warning: '{orange.500}',
  // white reads only 2.9:1 on orange-500
  warningForeground: '{orange.950}',
  destructive: '{red.700}',
  destructiveForeground: '{white}',
  info: '{blue.700}',
  infoForeground: '{white}',
  // text on the page; the fills (500/700) are too light or too dark for it
  successText: '{emerald.700}',
  warningText: '{orange.700}',
  destructiveText: '{red.700}',
  infoText: '{blue.700}',
};

/** Status text on the dark page. */
const STATUS_TEXT_DARK: Pick<
  ColorSchemeTokens,
  'successText' | 'warningText' | 'destructiveText' | 'infoText'
> = {
  successText: '{emerald.400}',
  warningText: '{orange.400}',
  destructiveText: '{red.400}',
  infoText: '{blue.400}',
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
        primary: '{pink.700}',
        primaryForeground: '{white}',
        primaryText: '{primary}',
        secondary: '{pink.100}',
        secondaryForeground: '{pink.800}',
        secondaryText: '{pink.700}',
        // light enough for muted text on it to reach 4.5:1
        muted: '{neutral.50}',
        mutedForeground: 'oklch(0.556 0 0)',
        accent: '{muted}',
        accentForeground: '{foreground}',
        card: 'oklch(1 0 0)',
        cardForeground: 'oklch(0.145 0 0)',
        popover: '{card}',
        popoverForeground: '{cardForeground}',
        border: 'oklch(0.922 0 0)',
        input: '{neutral.300}',
        ring: '{primary}',
        ...STATUS,
      },
      dark: {
        background: 'oklch(14.5% 0 0)',
        foreground: 'oklch(98.5% 0 0)',
        primary: '{pink.700}',
        primaryForeground: '{white}',
        // the 700 fill reads only about 3.4:1 as text on the dark page
        primaryText: '{pink.400}',
        // a dark shade with light text; the light one glares on a dark page
        secondary: '{pink.900}',
        secondaryForeground: '{pink.100}',
        secondaryText: '{pink.300}',
        muted: 'oklch(0.269 0 0)',
        mutedForeground: 'oklch(0.708 0 0)',
        accent: '{muted}',
        accentForeground: '{foreground}',
        card: 'oklch(0.205 0 0)',
        cardForeground: 'oklch(0.985 0 0)',
        popover: '{card}',
        popoverForeground: '{cardForeground}',
        border: 'oklch(1 0 0 / 10%)',
        input: 'oklch(1 0 0 / 25%)',
        ring: '{pink.500}',
        ...STATUS,
        ...STATUS_TEXT_DARK,
        destructive: '{red.600}',
      },
    },
  },
  components: COMPONENT_TOKENS,
};
