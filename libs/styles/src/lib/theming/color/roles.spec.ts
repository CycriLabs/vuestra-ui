import { BUILT_IN_THEMES } from '../presets/themes';
import { ColorSchemeTokens } from '../tokens';
import { apcaContrast, wcagContrast } from './contrast';
import { Oklch } from './oklch';
import { roleColors, roleTheme } from './roles';

/** Text on its background; each pair must reach WCAG 4.5:1. */
const TEXT_PAIRS: [keyof ColorSchemeTokens, keyof ColorSchemeTokens][] = [
  ['foreground', 'background'],
  ['foreground', 'canvas'],
  ['mutedForeground', 'canvas'],
  ['primaryText', 'canvas'],
  ['mutedForeground', 'background'],
  ['mutedForeground', 'muted'],
  ['primaryForeground', 'primary'],
  ['primaryText', 'background'],
  ['primaryText', 'selected'],
  ['primarySoftForeground', 'primarySoft'],
  ['secondaryForeground', 'secondary'],
  ['secondaryText', 'background'],
  ['successSoftForeground', 'successSoft'],
  ['warningForeground', 'warning'],
  ['warningSoftForeground', 'warningSoft'],
  ['destructiveForeground', 'destructive'],
  ['destructiveSoftForeground', 'destructiveSoft'],
  ['infoSoftForeground', 'infoSoft'],
];

function parse(value: string): Oklch {
  const match = /^oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)$/.exec(value);
  if (!match) {
    throw new Error(`Not a literal oklch() color: ${value}`);
  }
  return {
    l: Number(match[1]) / 100,
    c: Number(match[2]),
    h: Number(match[3]),
  };
}

describe('roleColors', () => {
  for (const theme of BUILT_IN_THEMES) {
    for (const mode of ['light', 'dark'] as const) {
      const scheme = theme.preset.semantic.colorScheme[mode];

      it(`${theme.name} (${mode}) reaches WCAG AA for all text`, () => {
        for (const [text, background] of TEXT_PAIRS) {
          const ratio = wcagContrast(
            parse(scheme[text]),
            parse(scheme[background])
          );
          expect({ text, background, ok: ratio >= 4.5 }).toEqual({
            text,
            background,
            ok: true,
          });
        }
      });

      it(`${theme.name} (${mode}) has 3:1 form control borders`, () => {
        expect(
          wcagContrast(parse(scheme.input), parse(scheme.background))
        ).toBeGreaterThanOrEqual(3);
      });

      it(`${theme.name} (${mode}) keeps secondary text lighter than body text`, () => {
        const body = Math.abs(
          apcaContrast(parse(scheme.foreground), parse(scheme.background))
        );
        const secondary = Math.abs(
          apcaContrast(parse(scheme.mutedForeground), parse(scheme.background))
        );
        expect(body - secondary).toBeGreaterThan(20);
      });
    }
  }

  it('gives every theme the same lightness per role', () => {
    const lightness = (name: keyof ColorSchemeTokens) =>
      new Set(
        BUILT_IN_THEMES.map(t =>
          parse(t.preset.semantic.colorScheme.light[name]).l.toFixed(2)
        )
      ).size;

    expect(lightness('canvas')).toBe(1);
    expect(lightness('background')).toBe(1);
    expect(lightness('primarySoft')).toBe(1);
    expect(lightness('selected')).toBe(1);
  });

  it('builds a partial preset from hues', () => {
    const options = {
      primary: { hue: 160, chroma: 0.12 },
      secondary: { hue: 190, chroma: 0.1 },
      neutralHue: 160,
      info: { hue: 250, chroma: 0.14 },
    };

    expect(roleTheme(options).semantic?.colorScheme).toEqual(
      roleColors(options).colorScheme
    );
  });
});
