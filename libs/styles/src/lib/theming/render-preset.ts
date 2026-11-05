import {
  COLOR_SCALES,
  ColorScale,
  ColorSchemeTokens,
  ComponentTokens,
  SHADES,
  ThemePreset,
  TokenValue,
} from './tokens';

export interface RenderOptions {
  /** Selector that activates the dark color scheme. */
  darkModeSelector: string;
  /**
   * Selector of the element the preset applies to; `:root` by default. Set
   * it, and a `darkModeSelector` within it (e.g. `.my-theme.dark`), to show a
   * preset inside a container, e.g. to compare themes on one page.
   */
  rootSelector?: string;
}

/** Tailwind's radius scale relative to its `--radius-lg` of 0.5rem. */
const RADIUS_SCALE = {
  xs: 0.25,
  sm: 0.5,
  md: 0.75,
  lg: 1,
  xl: 1.5,
  '2xl': 2,
  '3xl': 3,
  '4xl': 4,
};

/**
 * Renders a preset as CSS custom properties in the `theme` cascade layer, so
 * that unlayered application CSS always wins over it.
 *
 * @throws if a token references an unknown token
 */
export function renderPreset(
  preset: ThemePreset,
  options: RenderOptions
): string {
  const resolve = createResolver(preset);
  const { semantic } = preset;
  const dark = options.darkModeSelector;
  const rootSelector = options.rootSelector ?? ':root';
  // component tokens apply within the root unless it's the whole document
  const scoped = (host: string) =>
    rootSelector === ':root' ? host : `${rootSelector} ${host}`;

  const root: Record<string, string> = {};
  for (const [name, value] of Object.entries(preset.primitive)) {
    if (typeof value === 'string') {
      root[`--color-${name}`] = value;
    } else {
      for (const shade of SHADES) {
        root[`--color-${name}-${shade}`] = value[shade];
      }
    }
  }
  for (const scale of COLOR_SCALES) {
    const value = semantic[scale];
    const palette = typeof value === 'string' ? value.slice(1, -1) : undefined;
    if (
      palette !== undefined &&
      typeof preset.primitive[palette] !== 'object'
    ) {
      throw new Error(`Unknown palette ${value} for the ${scale} scale`);
    }
    for (const shade of SHADES) {
      root[`--${scale}-${shade}`] =
        palette !== undefined
          ? `var(--color-${palette}-${shade})`
          : resolve((value as ColorScale)[shade]);
    }
  }
  root['--radius'] = resolve(semantic.radius);
  for (const [size, factor] of Object.entries(RADIUS_SCALE)) {
    root[`--radius-${size}`] = `calc(var(--radius) * ${factor})`;
  }
  root['--spacing'] = resolve(semantic.spacing);
  root['--font-sans'] = resolve(semantic.font.sans);

  const light = colorSchemeProperties(semantic.colorScheme.light, resolve);
  const rules = [
    rule(rootSelector, { 'color-scheme': 'light', ...root, ...light }),
    rule(dark, {
      'color-scheme': 'dark',
      ...colorSchemeProperties(semantic.colorScheme.dark, resolve),
    }),
  ];
  const reserved = new Set([...Object.keys(root), ...Object.keys(light)]);

  for (const [name, tokens] of Object.entries(preset.components)) {
    const host = `:where(.vx-${kebabCase(name)})`;
    const { colorScheme, ...common } = tokens as ComponentTokens<
      Record<string, TokenValue>
    >;
    rules.push(
      rule(scoped(host), {
        ...componentProperties(name, common, resolve, reserved),
        ...componentProperties(
          name,
          colorScheme?.light ?? {},
          resolve,
          reserved
        ),
      }),
      rule(`${dark} ${host}`, {
        ...componentProperties(
          name,
          colorScheme?.dark ?? {},
          resolve,
          reserved
        ),
      })
    );
  }

  return `@layer theme {\n${rules.join('')}}\n`;
}

function colorSchemeProperties(
  tokens: ColorSchemeTokens,
  resolve: (value: TokenValue) => string
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(tokens).map(([name, value]) => [
      `--${kebabCase(name)}`,
      resolve(value),
    ])
  );
}

function componentProperties(
  component: string,
  tokens: Record<string, TokenValue | undefined>,
  resolve: (value: TokenValue) => string,
  reserved: Set<string>
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(tokens)
      .filter((entry): entry is [string, TokenValue] => entry[1] !== undefined)
      .map(([name, value]) => {
        const property = `--${kebabCase(component)}-${kebabCase(name)}`;
        if (reserved.has(property)) {
          throw new Error(
            `Component token ${component}.${name} collides with ${property}`
          );
        }
        return [property, resolve(value)];
      })
  );
}

function rule(selector: string, properties: Record<string, string>): string {
  const declarations = Object.entries(properties);
  if (declarations.length === 0) {
    return '';
  }
  const body = declarations
    .map(([property, value]) => `  ${property}: ${value};`)
    .join('\n');
  return `${selector} {\n${body}\n}\n`;
}

function createResolver(preset: ThemePreset): (value: TokenValue) => string {
  const scales = new Set<string>(COLOR_SCALES);
  const schemeTokens = new Set(Object.keys(preset.semantic.colorScheme.light));

  const resolveReference = (reference: string): string => {
    const [name, shade, ...rest] = reference.split('.');
    const primitive = preset.primitive[name];

    if (rest.length === 0 && shade !== undefined) {
      if (typeof primitive === 'object' && isShade(shade)) {
        return `var(--color-${name}-${shade})`;
      }
      if (scales.has(name) && isShade(shade)) {
        return `var(--${name}-${shade})`;
      }
    }
    if (name === 'radius' && rest.length === 0) {
      if (shade === undefined) {
        return 'var(--radius)';
      }
      if (shade in RADIUS_SCALE) {
        return `var(--radius-${shade})`;
      }
    }
    if (shade === undefined) {
      if (typeof primitive === 'string') {
        return `var(--color-${name})`;
      }
      if (schemeTokens.has(name)) {
        return `var(--${kebabCase(name)})`;
      }
    }
    throw new Error(`Unknown token reference {${reference}}`);
  };

  return value =>
    value.replace(/\{([\w.]+)\}/g, (_, ref) => resolveReference(ref));
}

function isShade(value: string): boolean {
  return (SHADES as readonly number[]).includes(Number(value));
}

function kebabCase(value: string): string {
  return value.replace(/[A-Z]/g, char => `-${char.toLowerCase()}`);
}
