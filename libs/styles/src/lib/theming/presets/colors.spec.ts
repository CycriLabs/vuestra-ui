import { definePreset } from '../define-preset';
import { roleColors } from '../color/roles';
import { BasePreset, BERRY_PLUM } from './base';
import { brandColors, surfaceColors } from './colors';

describe('brandColors', () => {
  it('sets the scales and the primary and secondary colors', () => {
    const { semantic } = definePreset(BasePreset, brandColors('teal', 'amber'));

    expect(semantic.primary).toBe('{teal}');
    expect(semantic.secondary).toBe('{amber}');
    expect(semantic.colorScheme.dark.primary).toBe('{teal.700}');
    expect(semantic.colorScheme.light.secondary).toBe('{amber.200}');
  });

  it('uses the light shade only in light mode', () => {
    const { colorScheme } = definePreset(
      BasePreset,
      brandColors('sky', 'blue', 100)
    ).semantic;

    expect(colorScheme.light.secondary).toBe('{blue.100}');
    expect(colorScheme.light.secondaryForeground).toBe('{blue.700}');
    expect(colorScheme.dark.secondary).toBe('{blue.900}');
    expect(colorScheme.dark.secondaryForeground).toBe('{blue.100}');
    expect(colorScheme.light.secondaryText).toBe('{blue.700}');
    expect(colorScheme.dark.secondaryText).toBe('{blue.300}');
  });
});

describe('BasePreset', () => {
  it('builds its colors from the Berry & Plum hues', () => {
    const { scales, colorScheme } = roleColors(BERRY_PLUM);

    expect(BasePreset.semantic.colorScheme).toEqual(colorScheme);
    expect(BasePreset.semantic.primary).toEqual(scales.primary);
  });

  it('uses a deep secondary shade in dark mode and a light one in light', () => {
    const { colorScheme } = BasePreset.semantic;

    expect(lightness(colorScheme.light.secondary)).toBeGreaterThan(0.9);
    expect(lightness(colorScheme.dark.secondary)).toBeLessThan(0.35);
    expect(lightness(colorScheme.dark.secondaryText)).toBeGreaterThan(0.6);
  });
});

describe('surfaceColors', () => {
  it('derives both color schemes from the gray palette', () => {
    const { colorScheme } = definePreset(
      BasePreset,
      surfaceColors('slate')
    ).semantic;

    expect(colorScheme.light.foreground).toBe('{slate.950}');
    expect(colorScheme.light.mutedForeground).toBe('{slate.500}');
    expect(colorScheme.dark.background).toBe('{slate.950}');
    expect(colorScheme.dark.card).toBe('{slate.900}');
    expect(colorScheme.light.primary).toBe(
      BasePreset.semantic.colorScheme.light.primary
    );
  });
});

function lightness(value: string): number {
  return Number(/^oklch\(([\d.]+)%/.exec(value)?.[1]) / 100;
}
