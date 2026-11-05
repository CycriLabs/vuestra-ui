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
> = {
  success: '{emerald.700}',
  successForeground: '{white}',
  warning: '{orange.500}',
  warningForeground: '{white}',
  destructive: '{rose.700}',
  destructiveForeground: '{white}',
  info: '{blue.700}',
  infoForeground: '{white}',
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
    destructive: '{rose}',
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
        secondary: '{pink.200}',
        secondaryForeground: '{pink.700}',
        secondaryText: '{pink.700}',
        muted: 'oklch(0.97 0 0)',
        mutedForeground: 'oklch(0.556 0 0)',
        accent: '{muted}',
        accentForeground: '{foreground}',
        card: 'oklch(1 0 0)',
        cardForeground: 'oklch(0.145 0 0)',
        popover: '{card}',
        popoverForeground: '{cardForeground}',
        border: 'oklch(0.922 0 0)',
        input: 'oklch(0.922 0 0)',
        ring: '{primary}',
        ...STATUS,
      },
      dark: {
        background: 'oklch(14.5% 0 0)',
        foreground: 'oklch(98.5% 0 0)',
        primary: '{pink.700}',
        primaryForeground: '{white}',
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
        input: 'oklch(1 0 0 / 15%)',
        ring: '{primary}',
        ...STATUS,
        destructive: '{red.600}',
      },
    },
  },
  components: COMPONENT_TOKENS,
};
