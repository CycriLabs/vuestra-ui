import type {
  ColorScale,
  ColorScaleName,
  ColorScheme,
  ColorSchemeTokens,
  PresetOverride,
  Shade,
} from '../tokens';
import { apcaContrast, wcagContrast } from './contrast';
import { formatOklch, Oklch, oklch } from './oklch';

/** A hue and the chroma its solid fill should have (sRGB permitting). */
export interface HueSpec {
  readonly hue: number;
  readonly chroma: number;
}

export interface RoleColorOptions {
  readonly primary: HueSpec;
  readonly secondary: HueSpec;
  /** Hue of the faint tint in the grays; usually the primary hue. */
  readonly neutralHue: number;
  /** The info color; pick a hue well away from the primary one. */
  readonly info: HueSpec;
}

/** Status colors shared by every theme. */
export const STATUS_HUES = {
  success: { hue: 152, chroma: 0.15 },
  warning: { hue: 72, chroma: 0.16 },
  destructive: { hue: 25, chroma: 0.19 },
} as const satisfies Record<string, HueSpec>;

type Mode = keyof ColorScheme<unknown>;

interface ModeTargets {
  /** Fixed lightness of page canvas, surfaces, cards, text, fills, lines. */
  readonly canvas: number;
  readonly background: number;
  readonly card: number;
  readonly foreground: number;
  readonly muted: number;
  readonly border: number;
  /** Chroma of the gray tint. */
  readonly neutralChroma: number;
  /** APCA Lc of the white label on a solid fill. */
  readonly fillLc: number;
  /** APCA Lc of colored text (links) on the page. */
  readonly textLc: number;
  readonly softLightness: number;
  readonly softChroma: number;
  /** APCA Lc of text on a soft fill (tags, notices, toasts). */
  readonly onSoftLc: number;
  readonly softBorderLightness: number;
  readonly selectedLightness: number;
  readonly selectedChroma: number;
  /** Lightness range to search for colored text. */
  readonly textRange: readonly [number, number];
}

/**
 * The readability targets every theme is built from. A theme only picks
 * hues and chroma; the lightness of each role is solved to meet these, so
 * all themes carry the same visual weight.
 */
export const ROLE_TARGETS: ColorScheme<ModeTargets> = {
  light: {
    canvas: 0.97,
    background: 1,
    card: 1,
    foreground: 0.2,
    muted: 0.968,
    border: 0.905,
    neutralChroma: 0.004,
    fillLc: 80,
    textLc: 80,
    softLightness: 0.955,
    softChroma: 0.045,
    onSoftLc: 80,
    softBorderLightness: 0.86,
    selectedLightness: 0.972,
    selectedChroma: 0.022,
    textRange: [0.15, 0.75],
  },
  dark: {
    canvas: 0.135,
    background: 0.165,
    card: 0.205,
    foreground: 0.965,
    muted: 0.255,
    border: 0.29,
    neutralChroma: 0.008,
    fillLc: 80,
    textLc: 68,
    softLightness: 0.29,
    softChroma: 0.065,
    onSoftLc: 75,
    softBorderLightness: 0.39,
    selectedLightness: 0.235,
    selectedChroma: 0.035,
    textRange: [0.45, 0.99],
  },
};

/** WCAG ratio of secondary text on the gray fill (light mode). */
const MUTED_TEXT_WCAG = 4.6;
/** APCA Lc of secondary text on the page (dark mode). */
const MUTED_TEXT_LC_DARK = 62;
/**
 * WCAG ratio of form control borders against the page (1.4.11: 3:1), with a
 * margin so the value still passes once rounded for CSS.
 */
const INPUT_BORDER_WCAG = 3.05;

/** Lightness of each scale shade, the same for every hue. */
const SCALE_LADDER: Record<Shade, readonly [number, number]> = {
  50: [0.97, 0.15],
  100: [0.935, 0.3],
  200: [0.885, 0.5],
  300: [0.81, 0.75],
  400: [0.71, 0.95],
  500: [0.62, 1],
  600: [0.55, 1],
  700: [0.48, 0.95],
  800: [0.42, 0.85],
  900: [0.37, 0.75],
  950: [0.27, 0.6],
};

const WHITE = oklch(1, 0, 0);

/**
 * Bisects lightness in [low, high] until `contrast(color)` equals `target`;
 * contrast must move monotonically across the range.
 */
function solveLightness(
  hue: number,
  chroma: number,
  target: number,
  contrast: (color: Oklch) => number,
  [low, high]: readonly [number, number]
): number {
  const error = (l: number) => contrast(oklch(l, chroma, hue)) - target;
  let [a, b] = [low, high];
  if (error(a) * error(b) > 0) {
    return Math.abs(error(a)) < Math.abs(error(b)) ? a : b;
  }
  for (let i = 0; i < 40; i++) {
    const mid = (a + b) / 2;
    if (error(a) * error(mid) <= 0) {
      b = mid;
    } else {
      a = mid;
    }
  }
  return (a + b) / 2;
}

/** The largest (light) or smallest (dark) lightness meeting a WCAG ratio. */
function solveWcag(
  hue: number,
  chroma: number,
  against: Oklch,
  ratio: number,
  darker: boolean
): number {
  let [low, high] = [0.05, 0.99];
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    const passes = wcagContrast(oklch(mid, chroma, hue), against) >= ratio;
    if (darker === passes) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return darker ? low : high;
}

interface ColorRoles {
  fill: Oklch;
  onFill: Oklch;
  text: Oklch;
  soft: Oklch;
  onSoft: Oklch;
  softBorder: Oklch;
}

function colorRoles(
  { hue, chroma }: HueSpec,
  t: ModeTargets,
  background: Oklch,
  darkLabel = false
): ColorRoles {
  let fill: Oklch;
  let onFill: Oklch;
  if (darkLabel) {
    // a light fill with a dark label, e.g. warning amber
    fill = oklch(0.8, chroma, hue);
    onFill = oklch(
      solveLightness(
        hue,
        0.06,
        80,
        c => Math.abs(apcaContrast(c, fill)),
        [0.05, 0.6]
      ),
      0.06,
      hue
    );
  } else {
    onFill = WHITE;
    fill = oklch(
      solveLightness(
        hue,
        chroma,
        t.fillLc,
        c => Math.abs(apcaContrast(WHITE, c)),
        [0.25, 0.75]
      ),
      chroma,
      hue
    );
  }
  const text = oklch(
    solveLightness(
      hue,
      chroma,
      t.textLc,
      c => Math.abs(apcaContrast(c, background)),
      t.textRange
    ),
    chroma,
    hue
  );
  const soft = oklch(t.softLightness, t.softChroma, hue);
  const onSoft = oklch(
    solveLightness(
      hue,
      chroma * 0.8,
      t.onSoftLc,
      c => Math.abs(apcaContrast(c, soft)),
      t.textRange
    ),
    chroma * 0.8,
    hue
  );
  const softBorder = oklch(t.softBorderLightness, t.softChroma * 1.6, hue);
  return { fill, onFill, text, soft, onSoft, softBorder };
}

function scale({ hue, chroma }: HueSpec): ColorScale {
  return Object.fromEntries(
    Object.entries(SCALE_LADDER).map(([shade, [l, factor]]) => [
      shade,
      formatOklch(oklch(l, chroma * factor, hue)),
    ])
  ) as unknown as ColorScale;
}

function scheme(options: RoleColorOptions, mode: Mode): ColorSchemeTokens {
  const t = ROLE_TARGETS[mode];
  const hue = options.neutralHue;
  const nc = t.neutralChroma;
  const background = oklch(t.background, mode === 'light' ? 0 : nc, hue);
  const card = oklch(t.card, mode === 'light' ? 0 : nc, hue);
  const foreground = oklch(t.foreground, nc * 2, hue);
  const muted = oklch(t.muted, nc, hue);
  const mutedForeground = oklch(
    mode === 'light'
      ? solveWcag(hue, nc * 2, muted, MUTED_TEXT_WCAG, true)
      : solveLightness(
          hue,
          nc * 2,
          MUTED_TEXT_LC_DARK,
          c => Math.abs(apcaContrast(c, background)),
          [0.4, 0.99]
        ),
    nc * 2,
    hue
  );
  const input = oklch(
    solveWcag(hue, nc, background, INPUT_BORDER_WCAG, mode === 'light'),
    nc,
    hue
  );

  const primary = colorRoles(options.primary, t, background);
  const secondary = colorRoles(options.secondary, t, background);
  const success = colorRoles(STATUS_HUES.success, t, background);
  const warning = colorRoles(STATUS_HUES.warning, t, background, true);
  const destructive = colorRoles(STATUS_HUES.destructive, t, background);
  const info = colorRoles(options.info, t, background);

  const f = formatOklch;
  const status = (name: string, roles: ColorRoles) => ({
    [name]: f(roles.fill),
    [`${name}Foreground`]: f(roles.onFill),
    [`${name}Text`]: f(roles.text),
    [`${name}Soft`]: f(roles.soft),
    [`${name}SoftForeground`]: f(roles.onSoft),
    [`${name}SoftBorder`]: f(roles.softBorder),
  });

  return {
    canvas: f(oklch(t.canvas, nc * 1.25, hue)),
    background: f(background),
    foreground: f(foreground),
    card: f(card),
    cardForeground: '{foreground}',
    popover: '{card}',
    popoverForeground: '{cardForeground}',
    muted: f(muted),
    mutedForeground: f(mutedForeground),
    accent: '{muted}',
    accentForeground: '{foreground}',
    border: f(oklch(t.border, nc, hue)),
    input: f(input),
    ring: mode === 'light' ? '{primary}' : '{primaryText}',
    selected: f(
      oklch(t.selectedLightness, t.selectedChroma, options.primary.hue)
    ),
    ...status('primary', primary),
    // secondary is a soft color: its fill is the soft shade
    secondary: f(secondary.soft),
    secondaryForeground: f(secondary.onSoft),
    secondaryText: f(secondary.text),
    secondarySoftBorder: f(secondary.softBorder),
    ...status('success', success),
    ...status('warning', warning),
    ...status('destructive', destructive),
    ...status('info', info),
  } as ColorSchemeTokens;
}

export interface RoleColors {
  readonly scales: Record<ColorScaleName, ColorScale>;
  readonly colorScheme: ColorScheme<ColorSchemeTokens>;
}

/**
 * Builds every color token of a theme from its hues: the six scales and
 * the light and dark color schemes, each role at its readability target.
 */
export function roleColors(options: RoleColorOptions): RoleColors {
  return {
    scales: {
      primary: scale(options.primary),
      secondary: scale(options.secondary),
      success: scale(STATUS_HUES.success),
      warning: scale(STATUS_HUES.warning),
      destructive: scale(STATUS_HUES.destructive),
      info: scale(options.info),
    },
    colorScheme: {
      light: scheme(options, 'light'),
      dark: scheme(options, 'dark'),
    },
  };
}

/** {@link roleColors} as a partial preset to pass to `definePreset`. */
export function roleTheme(options: RoleColorOptions): PresetOverride {
  const { scales, colorScheme } = roleColors(options);
  return { semantic: { ...scales, colorScheme } };
}
