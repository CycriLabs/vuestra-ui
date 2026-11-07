import { definePreset, mergeOverrides } from './define-preset';
import { BasePreset } from './presets/base';

describe('definePreset', () => {
  it('merges nested overrides into the base and keeps everything else', () => {
    const preset = definePreset(BasePreset, {
      semantic: { colorScheme: { dark: { primary: '{sky.700}' } } },
    });

    expect(preset.semantic.colorScheme.dark.primary).toBe('{sky.700}');
    expect(preset.semantic.colorScheme.light.primary).toBe(
      BasePreset.semantic.colorScheme.light.primary
    );
    expect(preset.semantic.colorScheme.dark.background).toBe(
      BasePreset.semantic.colorScheme.dark.background
    );
    expect(preset.primitive).toEqual(BasePreset.primitive);
  });

  it('applies several overrides in order', () => {
    const preset = definePreset(
      BasePreset,
      { semantic: { radius: '0' } },
      { semantic: { radius: '1rem', spacing: '0.2rem' } }
    );

    expect(preset.semantic.radius).toBe('1rem');
    expect(preset.semantic.spacing).toBe('0.2rem');
  });

  it('replaces a scale given as palette reference with an explicit scale', () => {
    const base = definePreset(BasePreset, { semantic: { primary: '{pink}' } });
    const preset = definePreset(base, {
      semantic: { primary: { 500: 'red' } },
    });

    expect(preset.semantic.primary).toEqual({ 500: 'red' });
  });

  it('merges single shades into an explicit scale', () => {
    const preset = definePreset(BasePreset, {
      semantic: { primary: { 500: 'red' } },
    });

    expect(preset.semantic.primary).toEqual({
      ...(BasePreset.semantic.primary as object),
      500: 'red',
    });
  });

  it('does not change the base preset', () => {
    definePreset(BasePreset, { semantic: { radius: '0' } });

    expect(BasePreset.semantic.radius).toBe('0.5rem');
  });
});

describe('mergeOverrides', () => {
  it('merges partial presets without a base', () => {
    expect(
      mergeOverrides(
        {
          semantic: { radius: '0', colorScheme: { light: { primary: 'red' } } },
        },
        { semantic: { colorScheme: { dark: { primary: 'blue' } } } },
        { semantic: { radius: '1rem' } }
      )
    ).toEqual({
      semantic: {
        radius: '1rem',
        colorScheme: { light: { primary: 'red' }, dark: { primary: 'blue' } },
      },
    });
  });
});
