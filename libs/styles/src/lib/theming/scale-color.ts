import { ColorScaleName, Shade, ThemePreset } from './tokens';

/**
 * The CSS color of a shade of a semantic scale, resolved from the preset
 * itself, e.g. to show a swatch of a theme that is not applied. Undefined if
 * the scale references an unknown palette.
 */
export function scaleColor(
  preset: ThemePreset,
  scale: ColorScaleName,
  shade: Shade
): string | undefined {
  const value = preset.semantic[scale];
  const palette =
    typeof value === 'string'
      ? preset.primitive[value.replace(/^\{|\}$/g, '')]
      : value;
  return typeof palette === 'object' ? palette[shade] : undefined;
}
