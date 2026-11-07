import { definePreset } from '../define-preset';
import { renderPreset } from '../render-preset';
import { BasePreset } from './base';
import { brandColors, surfaceColors } from './colors';
import { AzureBlue } from './themes';

const OPTIONS = { darkModeSelector: '.dark' };

function ruleOf(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`);
  expect(start).toBeGreaterThanOrEqual(0);
  return css.slice(start, css.indexOf('}', start) + 1);
}

describe('brandColors', () => {
  it('sets the scales and the light secondary shade', () => {
    const { semantic } = definePreset(BasePreset, brandColors('teal', 'amber'));

    expect(semantic.primary).toBe('{teal}');
    expect(semantic.secondary).toBe('{amber}');
    expect(semantic.colorScheme.light.secondary).toBe('{secondary.100}');
  });

  it('can use the 200 shade as light secondary', () => {
    const { semantic } = definePreset(
      BasePreset,
      brandColors('teal', 'amber', 200)
    );

    expect(semantic.colorScheme.light.secondary).toBe('{secondary.200}');
  });

  it('takes the primary fill, text and ring from the primary scale', () => {
    const css = renderPreset(
      definePreset(BasePreset, brandColors('blue', 'blue')),
      OPTIONS
    );
    const root = ruleOf(css, ':root');
    const dark = ruleOf(css, '.dark');

    expect(root).toContain('--primary-400: var(--color-blue-400);');
    expect(root).toContain('--primary: var(--primary-700);');
    expect(dark).toContain('--primary-text: var(--primary-400);');
    expect(dark).toContain('--ring: var(--primary-500);');
  });
});

describe('BasePreset', () => {
  it('uses a light secondary shade in light and a dark one in dark mode', () => {
    const { colorScheme } = BasePreset.semantic;

    expect(colorScheme.light.secondary).toBe('{secondary.100}');
    expect(colorScheme.light.secondaryForeground).toBe('{secondary.800}');
    expect(colorScheme.light.secondaryText).toBe('{secondary.700}');
    expect(colorScheme.dark.secondary).toBe('{secondary.900}');
    expect(colorScheme.dark.secondaryForeground).toBe('{secondary.100}');
    expect(colorScheme.dark.secondaryText).toBe('{secondary.300}');
  });
});

describe('status colors', () => {
  it('use dark text on the warning fill and come from the status scales', () => {
    const { colorScheme } = BasePreset.semantic;

    expect(colorScheme.light.warningForeground).toBe('{warning.950}');
    expect(colorScheme.light.destructive).toBe('{destructive.700}');
    expect(colorScheme.dark.destructive).toBe('{destructive.600}');
    expect(colorScheme.light.warningText).toBe('{warning.700}');
    expect(colorScheme.dark.successText).toBe('{success.400}');
  });

  it('follow an overridden status palette', () => {
    const root = ruleOf(renderPreset(AzureBlue, OPTIONS), ':root');

    expect(root).toContain('--info-700: var(--color-cyan-700);');
    expect(root).toContain('--info-text: var(--info-700);');
  });
});

describe('surfaceColors', () => {
  it('derives both color schemes from the gray palette', () => {
    const { colorScheme } = definePreset(
      BasePreset,
      surfaceColors('slate')
    ).semantic;

    expect(colorScheme.light.foreground).toBe('{slate.950}');
    expect(colorScheme.light.muted).toBe('{slate.100}');
    expect(colorScheme.light.mutedForeground).toBe(
      'color-mix(in oklab, {slate.500} 70%, {slate.600})'
    );
    expect(colorScheme.light.input).toBe(
      'color-mix(in oklab, {slate.400}, {slate.500})'
    );
    expect(colorScheme.dark.background).toBe('{slate.950}');
    expect(colorScheme.dark.card).toBe('{slate.900}');
    expect(colorScheme.light.primary).toBe(
      BasePreset.semantic.colorScheme.light.primary
    );
  });
});
