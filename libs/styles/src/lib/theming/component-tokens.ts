import type { ComponentsTokens, TokenValue } from './tokens';

/*
 * Tokens of the core components in @eam-js/components. They cover shape and
 * surface; variant colors come from the semantic tokens. Colors that a
 * semantic token already describes (card, popover) are not repeated here.
 */

export interface ButtonTokens {
  radius: TokenValue;
  fontWeight: TokenValue;
  hoverShadow: TokenValue;
}

/** Shared by input, textarea and the select trigger. */
export interface InputTokens {
  radius: TokenValue;
  background: TokenValue;
  border: TokenValue;
  focusBorder: TokenValue;
  focusRing: TokenValue;
  shadow: TokenValue;
}

/** The select popup. */
export interface SelectTokens {
  radius: TokenValue;
  background: TokenValue;
  foreground: TokenValue;
  shadow: TokenValue;
  optionRadius: TokenValue;
  optionActiveBackground: TokenValue;
}

export interface CheckboxTokens {
  radius: TokenValue;
  border: TokenValue;
  checkedBackground: TokenValue;
  checkedBorder: TokenValue;
  /** The check and the dash of the indeterminate state. */
  checkedForeground: TokenValue;
}

export interface DialogTokens {
  radius: TokenValue;
  background: TokenValue;
  shadow: TokenValue;
  footerBackground: TokenValue;
}

export interface PopoverTokens {
  radius: TokenValue;
  shadow: TokenValue;
  padding: TokenValue;
}

export interface TooltipTokens {
  radius: TokenValue;
  background: TokenValue;
  foreground: TokenValue;
  paddingX: TokenValue;
  paddingY: TokenValue;
}

export interface CardTokens {
  radius: TokenValue;
  shadow: TokenValue;
  padding: TokenValue;
}

export interface TagTokens {
  radius: TokenValue;
  fontWeight: TokenValue;
}

/** Defaults of the core component tokens, matching Tailwind's scales. */
export const COMPONENT_TOKENS = {
  button: {
    radius: '{radius.md}',
    fontWeight: '500',
    hoverShadow: 'var(--shadow-sm)',
  },
  input: {
    radius: '{radius.md}',
    background: '{background}',
    border: '{input}',
    focusBorder: '{ring}',
    focusRing: 'color-mix(in oklab, {ring} 50%, transparent)',
    shadow: 'var(--shadow-xs)',
    colorScheme: {
      dark: { background: 'color-mix(in oklab, {input} 30%, transparent)' },
    },
  },
  select: {
    radius: '{radius.md}',
    background: '{background}',
    foreground: '{foreground}',
    shadow: 'var(--shadow-md)',
    optionRadius: '{radius.sm}',
    optionActiveBackground: '{muted}',
  },
  checkbox: {
    radius: '{radius.sm}',
    border: '{input}',
    checkedBackground: '{primary}',
    checkedBorder: '{primary}',
    checkedForeground: '{primaryForeground}',
  },
  dialog: {
    radius: '{radius.xl}',
    background: '{background}',
    shadow: 'var(--shadow-xl)',
    footerBackground: '{muted}',
  },
  popover: {
    radius: '{radius.sm}',
    shadow: 'var(--shadow-sm)',
    padding: '1rem',
  },
  tooltip: {
    radius: '{radius.md}',
    background: '{foreground}',
    foreground: '{background}',
    paddingX: '0.75rem',
    paddingY: '0.375rem',
  },
  card: {
    radius: '{radius.xl}',
    shadow: 'var(--shadow-sm)',
    padding: '1.5rem',
  },
  tag: {
    radius: '9999px',
    fontWeight: '500',
  },
} satisfies ComponentsTokens;
