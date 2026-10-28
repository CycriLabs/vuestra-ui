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
