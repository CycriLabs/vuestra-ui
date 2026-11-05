import { definePreset } from '../define-preset';
import { BasePreset } from './base';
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
  it('has a dark secondary color in dark mode', () => {
    const { colorScheme } = BasePreset.semantic;

    expect(colorScheme.light.secondary).toBe('{pink.200}');
    expect(colorScheme.dark.secondary).toBe('{pink.900}');
    expect(colorScheme.dark.secondaryForeground).toBe('{pink.100}');
  });

  it('has a secondary text color that reads in both schemes', () => {
    const { colorScheme } = BasePreset.semantic;

    expect(colorScheme.light.secondaryText).toBe('{pink.700}');
    expect(colorScheme.dark.secondaryText).toBe('{pink.300}');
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
