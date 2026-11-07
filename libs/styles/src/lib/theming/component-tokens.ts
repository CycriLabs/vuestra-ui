import type { ComponentsTokens, TokenValue } from './tokens';

/*
 * Tokens of the core components in @vuestra/components. They cover shape and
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

/**
 * The colors are per variant: primary, secondary, info, success, warning and
 * error. The default variant uses the muted color and `selectedBackground`.
 */
export interface TagTokens {
  radius: TokenValue;
  fontWeight: TokenValue;
  /** Of the default variant while selected or hovered. */
  selectedBackground: TokenValue;
  primaryBackground: TokenValue;
  primaryForeground: TokenValue;
  primaryBorder: TokenValue;
  secondaryBackground: TokenValue;
  secondaryForeground: TokenValue;
  secondaryBorder: TokenValue;
  infoBackground: TokenValue;
  infoForeground: TokenValue;
  infoBorder: TokenValue;
  successBackground: TokenValue;
  successForeground: TokenValue;
  successBorder: TokenValue;
  warningBackground: TokenValue;
  warningForeground: TokenValue;
  warningBorder: TokenValue;
  errorBackground: TokenValue;
  errorForeground: TokenValue;
  errorBorder: TokenValue;
}

export interface SwitchTokens {
  radius: TokenValue;
  background: TokenValue;
  checkedBackground: TokenValue;
  thumbBackground: TokenValue;
  thumbShadow: TokenValue;
}

export interface RadioTokens {
  border: TokenValue;
  checkedBackground: TokenValue;
  checkedBorder: TokenValue;
  /** The ring between the border and the dot. */
  checkedForeground: TokenValue;
}

export interface SelectButtonTokens {
  radius: TokenValue;
  background: TokenValue;
  padding: TokenValue;
  optionRadius: TokenValue;
  checkedBackground: TokenValue;
  checkedShadow: TokenValue;
}

/** Shared by the tab group and the tab nav bar. */
export interface TabsTokens {
  radius: TokenValue;
  background: TokenValue;
  padding: TokenValue;
  tabRadius: TokenValue;
  activeBackground: TokenValue;
  activeBorder: TokenValue;
  activeShadow: TokenValue;
  /** The line under the active link of the underlined nav bar. */
  underline: TokenValue;
}

export interface MenuTokens {
  radius: TokenValue;
  background: TokenValue;
  foreground: TokenValue;
  shadow: TokenValue;
  padding: TokenValue;
  itemRadius: TokenValue;
  itemActiveBackground: TokenValue;
}

/** Set on the provider, so they can be overridden there. */
export interface SidebarTokens {
  width: TokenValue;
  background: TokenValue;
  foreground: TokenValue;
  border: TokenValue;
  shadow: TokenValue;
  /** The off-canvas sidebar on small screens. */
  mobileShadow: TokenValue;
  backdrop: TokenValue;
}

export interface SidePanelTokens {
  background: TokenValue;
  foreground: TokenValue;
  shadowColor: TokenValue;
  resizerColor: TokenValue;
}

export interface TableTokens {
  border: TokenValue;
  headerBackground: TokenValue;
  headerForeground: TokenValue;
  rowHoverBackground: TokenValue;
  rowSelectedBackground: TokenValue;
  detailBackground: TokenValue;
  footerBackground: TokenValue;
}

export interface PaginatorTokens {
  gap: TokenValue;
  fontSize: TokenValue;
}

export interface CalendarTokens {
  radius: TokenValue;
  border: TokenValue;
  headerBackground: TokenValue;
  dayHoverBackground: TokenValue;
  daySelectedBackground: TokenValue;
  focusRing: TokenValue;
  todayBackground: TokenValue;
  todayForeground: TokenValue;
}

/** The popup of the date pickers. */
export interface DatePickerTokens {
  radius: TokenValue;
  background: TokenValue;
  foreground: TokenValue;
  shadow: TokenValue;
  padding: TokenValue;
}

/** The month grid of the date pickers, also used on its own. */
export interface DatePickerCalendarTokens {
  cellRadius: TokenValue;
  cellHoverBackground: TokenValue;
  cellSelectedBackground: TokenValue;
  cellSelectedForeground: TokenValue;
  todayBorder: TokenValue;
  rangeBackground: TokenValue;
}

/** The colors are per type: info, success, warning and error. */
export interface NotificationBoxTokens {
  radius: TokenValue;
  padding: TokenValue;
  infoBackground: TokenValue;
  infoForeground: TokenValue;
  infoBorder: TokenValue;
  successBackground: TokenValue;
  successForeground: TokenValue;
  successBorder: TokenValue;
  warningBackground: TokenValue;
  warningForeground: TokenValue;
  warningBorder: TokenValue;
  errorBackground: TokenValue;
  errorForeground: TokenValue;
  errorBorder: TokenValue;
}

/** The bubbles of the own (outgoing) and other (incoming) messages. */
export interface ChatTokens {
  outgoingBackground: TokenValue;
  outgoingForeground: TokenValue;
  incomingBackground: TokenValue;
}

/** Set on the container of the toasts; the colors are per type. */
export interface ToastTokens {
  width: TokenValue;
  gap: TokenValue;
  radius: TokenValue;
  padding: TokenValue;
  shadow: TokenValue;
  infoBackground: TokenValue;
  infoForeground: TokenValue;
  infoBorder: TokenValue;
  successBackground: TokenValue;
  successForeground: TokenValue;
  successBorder: TokenValue;
  warningBackground: TokenValue;
  warningForeground: TokenValue;
  warningBorder: TokenValue;
  errorBackground: TokenValue;
  errorForeground: TokenValue;
  errorBorder: TokenValue;
}

export interface AvatarTokens {
  radius: TokenValue;
  background: TokenValue;
}

export interface ProgressTokens {
  radius: TokenValue;
  background: TokenValue;
}

export interface SkeletonTokens {
  radius: TokenValue;
  background: TokenValue;
  opacity: TokenValue;
  /** The highlight of the wave animation. */
  wave: TokenValue;
  speed: TokenValue;
}

/** The command bar dialog and its trigger button. */
export interface CommandBarTokens {
  itemRadius: TokenValue;
  itemActiveBackground: TokenValue;
  buttonRadius: TokenValue;
  buttonBackground: TokenValue;
  buttonForeground: TokenValue;
  buttonShadow: TokenValue;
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
      dark: { background: '{card}' },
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
    radius: '{radius.md}',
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
    selectedBackground: '{primarySoft}',
    primaryBackground: '{primarySoft}',
    primaryForeground: '{primarySoftForeground}',
    primaryBorder: '{primarySoftBorder}',
    secondaryBackground: '{secondary}',
    secondaryForeground: '{secondaryForeground}',
    secondaryBorder: '{secondarySoftBorder}',
    infoBackground: '{infoSoft}',
    infoForeground: '{infoSoftForeground}',
    infoBorder: '{infoSoftBorder}',
    successBackground: '{successSoft}',
    successForeground: '{successSoftForeground}',
    successBorder: '{successSoftBorder}',
    warningBackground: '{warningSoft}',
    warningForeground: '{warningSoftForeground}',
    warningBorder: '{warningSoftBorder}',
    errorBackground: '{destructiveSoft}',
    errorForeground: '{destructiveSoftForeground}',
    errorBorder: '{destructiveSoftBorder}',
  },
  switch: {
    radius: '9999px',
    background: '{input}',
    checkedBackground: '{primary}',
    thumbBackground: '{background}',
    thumbShadow: 'var(--shadow-lg)',
  },
  radio: {
    border: '{input}',
    checkedBackground: '{primary}',
    checkedBorder: '{primary}',
    checkedForeground: '{background}',
  },
  selectButton: {
    radius: '{radius.md}',
    background: '{muted}',
    padding: '0.125rem',
    optionRadius: '{radius.sm}',
    checkedBackground: '{background}',
    checkedShadow: 'var(--shadow-sm)',
  },
  tabs: {
    radius: '{radius.lg}',
    background: '{muted}',
    padding: '0.1875rem',
    tabRadius: '{radius.md}',
    activeBackground: '{background}',
    activeBorder: '{input}',
    activeShadow: '0 0 #0000',
    underline: '{primary}',
  },
  menu: {
    radius: '{radius.md}',
    background: '{background}',
    foreground: '{foreground}',
    shadow: 'var(--shadow-md)',
    padding: '0.25rem',
    itemRadius: '{radius.sm}',
    itemActiveBackground: '{muted}',
  },
  sidebar: {
    width: '16rem',
    background: '{background}',
    foreground: '{foreground}',
    border: '{border}',
    shadow: 'none',
    mobileShadow:
      '0 8px 10px -5px rgb(0 0 0 / 0.2), 0 16px 24px 2px rgb(0 0 0 / 0.14)',
    backdrop: 'rgb(0 0 0 / 0.4)',
  },
  sidePanel: {
    background: '{background}',
    foreground: '{foreground}',
    shadowColor: 'rgb(0 0 0 / 12%)',
    resizerColor: '{primary}',
  },
  table: {
    border: '{border}',
    headerBackground: '{card}',
    headerForeground: '{mutedForeground}',
    rowHoverBackground: 'color-mix(in oklab, {muted} 50%, transparent)',
    rowSelectedBackground: '{selected}',
    detailBackground: 'color-mix(in oklab, {muted} 30%, transparent)',
    footerBackground: '{card}',
  },
  paginator: {
    gap: '0.5rem',
    fontSize: '0.875rem',
  },
  calendar: {
    radius: '{radius.lg}',
    border: '{border}',
    headerBackground: '{muted}',
    dayHoverBackground: 'color-mix(in oklab, {secondary} 40%, transparent)',
    daySelectedBackground: '{primarySoft}',
    focusRing: '{primary}',
    todayBackground: '{primary}',
    todayForeground: '{primaryForeground}',
  },
  datePicker: {
    radius: '{radius.md}',
    background: '{background}',
    foreground: '{foreground}',
    shadow: 'var(--shadow-md)',
    padding: '0.75rem',
  },
  datePickerCalendar: {
    cellRadius: '{radius.md}',
    cellHoverBackground: '{secondary}',
    cellSelectedBackground: '{primary}',
    cellSelectedForeground: '{primaryForeground}',
    todayBorder: '{primary}',
    rangeBackground: 'color-mix(in oklab, {primary} 15%, transparent)',
  },
  notificationBox: {
    radius: '{radius.xl}',
    padding: '0.75rem',
    infoBackground: '{infoSoft}',
    infoForeground: '{infoSoftForeground}',
    infoBorder: '{infoSoftBorder}',
    successBackground: '{successSoft}',
    successForeground: '{successSoftForeground}',
    successBorder: '{successSoftBorder}',
    warningBackground: '{warningSoft}',
    warningForeground: '{warningSoftForeground}',
    warningBorder: '{warningSoftBorder}',
    errorBackground: '{destructiveSoft}',
    errorForeground: '{destructiveSoftForeground}',
    errorBorder: '{destructiveSoftBorder}',
  },
  chat: {
    outgoingBackground: '{primarySoft}',
    outgoingForeground: '{primarySoftForeground}',
    incomingBackground: '{muted}',
  },
  toast: {
    width: '20rem',
    gap: '0.5rem',
    radius: '{radius.xl}',
    padding: '0.75rem',
    shadow: 'var(--shadow-lg)',
    infoBackground: '{infoSoft}',
    infoForeground: '{infoSoftForeground}',
    infoBorder: '{infoSoftBorder}',
    successBackground: '{successSoft}',
    successForeground: '{successSoftForeground}',
    successBorder: '{successSoftBorder}',
    warningBackground: '{warningSoft}',
    warningForeground: '{warningSoftForeground}',
    warningBorder: '{warningSoftBorder}',
    errorBackground: '{destructiveSoft}',
    errorForeground: '{destructiveSoftForeground}',
    errorBorder: '{destructiveSoftBorder}',
  },
  avatar: {
    radius: '{radius.sm}',
    background: '{muted}',
  },
  progress: {
    radius: '9999px',
    background: '{muted}',
  },
  commandBar: {
    itemRadius: '{radius.sm}',
    itemActiveBackground: '{primarySoft}',
    buttonRadius: '{radius.sm}',
    buttonBackground: '{secondary}',
    buttonForeground: '{foreground}',
    buttonShadow: 'var(--shadow-md)',
  },
  skeleton: {
    radius: '{radius.sm}',
    background: '{foreground}',
    opacity: '0.1',
    wave: 'rgb(255 255 255 / 0.3)',
    speed: '1500ms',
  },
} satisfies ComponentsTokens;
