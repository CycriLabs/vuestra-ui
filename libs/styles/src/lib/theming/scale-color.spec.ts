import { PALETTES } from './palettes';
import { BasePreset } from './presets/base';
import { definePreset } from './define-preset';
import { scaleColor } from './scale-color';

describe('scaleColor', () => {
  it('resolves a scale referencing a palette', () => {
    const preset = definePreset(BasePreset, {
      semantic: { primary: '{teal}' },
    });

    expect(scaleColor(preset, 'primary', 700)).toBe(PALETTES.teal[700]);
  });

  it('reads a scale defined inline', () => {
    const preset = definePreset(BasePreset, {
      semantic: { primary: PALETTES.lime },
    });

    expect(scaleColor(preset, 'primary', 500)).toBe(PALETTES.lime[500]);
  });

  it('is undefined for an unknown palette', () => {
    const preset = definePreset(BasePreset, {
      semantic: { primary: '{unknown}' },
    });

    expect(scaleColor(preset, 'primary', 500)).toBeUndefined();
  });
});
