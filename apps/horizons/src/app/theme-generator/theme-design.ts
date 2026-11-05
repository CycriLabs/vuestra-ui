import {
  brandColors,
  ColorSchemeTokens,
  ComponentTokenMap,
  DENSITY_PRESETS,
  FONT_PRESETS,
  mergeOverrides,
  PALETTES,
  PaletteName,
  PresetOverride,
  RADIUS_PRESETS,
  surfaceColors,
  ThemeDefinition,
} from '@vuestra/styles';

export type ColorSchemeName = 'light' | 'dark';
export type ColorSchemeTokenName = keyof ColorSchemeTokens;
export type ComponentName = keyof ComponentTokenMap;
export type RadiusPreset = keyof typeof RADIUS_PRESETS;
export type DensityPreset = keyof typeof DENSITY_PRESETS;
export type FontPreset = keyof typeof FONT_PRESETS;

const GRAY_PALETTES: PaletteName[] = [
  'slate',
  'gray',
  'zinc',
  'neutral',
  'stone',
  'mauve',
  'olive',
  'mist',
  'taupe',
];

export const SURFACE_PALETTES = GRAY_PALETTES;
export const BRAND_PALETTES = (Object.keys(PALETTES) as PaletteName[]).filter(
  palette => !GRAY_PALETTES.includes(palette)
);

/** The choices of the theme designer; unset choices keep the base theme. */
export interface ThemeDesign {
  /** Name of the built-in theme the design derives from. */
  base: string;
  primary?: PaletteName;
  secondary?: PaletteName;
  surface?: PaletteName;
  radius?: RadiusPreset;
  density?: DensityPreset;
  font?: FontPreset;
  colorScheme: Record<
    ColorSchemeName,
    Partial<Record<ColorSchemeTokenName, string>>
  >;
  components: Partial<Record<ComponentName, Record<string, string>>>;
}

export function emptyDesign(base: string): ThemeDesign {
  return { base, colorScheme: { light: {}, dark: {} }, components: {} };
}

/** The partial preset to merge into the base theme. */
export function designOverride(design: ThemeDesign): PresetOverride {
  const primary = design.primary;
  const secondary = design.secondary ?? primary;
  return mergeOverrides(
    primary && secondary ? brandColors(primary, secondary) : {},
    !primary && secondary ? secondaryColors(secondary) : {},
    design.surface ? surfaceColors(design.surface) : {},
    design.radius ? RADIUS_PRESETS[design.radius] : {},
    design.density ? DENSITY_PRESETS[design.density] : {},
    design.font ? FONT_PRESETS[design.font] : {},
    {
      semantic: {
        colorScheme: {
          light: withoutEmpty(design.colorScheme.light),
          dark: withoutEmpty(design.colorScheme.dark),
        },
      },
      components: Object.fromEntries(
        Object.entries(design.components).map(([name, tokens]) => [
          name,
          withoutEmpty(tokens),
        ])
      ),
    }
  );
}

/** Drops the empty objects left by unset choices. */
export function compact(value: PresetOverride): PresetOverride {
  return compactObject(value) ?? {};
}

export function exportJson(design: ThemeDesign): string {
  return JSON.stringify(
    { extends: design.base, override: compact(designOverride(design)) },
    null,
    2
  );
}

export function exportTypeScript(
  design: ThemeDesign,
  base: ThemeDefinition
): string {
  const baseName = pascalCase(base.name);
  const override = toTypeScript(compact(designOverride(design)), '');
  return `import { ${baseName}, definePreset } from '@vuestra/styles';

export const MyTheme = definePreset(${baseName}, ${override});
`;
}

function secondaryColors(secondary: PaletteName): PresetOverride {
  const scheme = {
    secondary: `{${secondary}.200}`,
    secondaryForeground: `{${secondary}.700}`,
  };
  return {
    semantic: {
      secondary: `{${secondary}}`,
      colorScheme: { light: scheme, dark: scheme },
    },
  };
}

function withoutEmpty<T extends Record<string, string | undefined>>(
  tokens: T
): Partial<T> {
  return Object.fromEntries(
    Object.entries(tokens).filter(([, value]) => value?.trim())
  ) as Partial<T>;
}

function compactObject(value: object): object | undefined {
  const entries = Object.entries(value).flatMap(([key, child]) => {
    const compacted =
      typeof child === 'object' && child !== null
        ? compactObject(child)
        : child;
    return compacted === undefined ? [] : [[key, compacted]];
  });
  return entries.length ? Object.fromEntries(entries) : undefined;
}

function pascalCase(name: string): string {
  return name
    .split('-')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function toTypeScript(value: unknown, indent: string): string {
  if (typeof value !== 'object' || value === null) {
    return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  }
  const entries = Object.entries(value);
  if (!entries.length) {
    return '{}';
  }
  const inner = `${indent}  `;
  const lines = entries.map(
    ([key, child]) =>
      `${inner}${propertyName(key)}: ${toTypeScript(child, inner)},`
  );
  return `{\n${lines.join('\n')}\n${indent}}`;
}

function propertyName(key: string): string {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? key : `'${key}'`;
}
