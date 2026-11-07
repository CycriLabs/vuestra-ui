import { definePreset } from './define-preset';
import { BasePreset } from './presets/base';
import { renderPreset } from './render-preset';
import { ColorScale, ThemePreset } from './tokens';

const { light: lightScheme, dark: darkScheme } =
  BasePreset.semantic.colorScheme;
const scale = (name: 'primary' | 'success') =>
  BasePreset.semantic[name] as ColorScale;

declare module './tokens' {
  interface ComponentTokenMap {
    testButton: { background: TokenValue; radius: TokenValue };
  }
}

const OPTIONS = { darkModeSelector: '.dark' };

function ruleOf(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`);
  expect(start).toBeGreaterThanOrEqual(0);
  return css.slice(start, css.indexOf('}', start) + 1);
}

describe('renderPreset', () => {
  const css = renderPreset(BasePreset, OPTIONS);

  it('renders into the theme cascade layer', () => {
    expect(css.startsWith('@layer theme {')).toBe(true);
  });

  it('renders primitives, scales and the light color scheme on :root', () => {
    const root = ruleOf(css, ':root');

    expect(root).toContain('--color-pink-700: oklch(52.5% 0.223 3.958);');
    expect(root).toContain('--color-white: #fff;');
    expect(root).toContain(`--primary-200: ${scale('primary')[200]};`);
    expect(root).toContain(`--success-50: ${scale('success')[50]};`);
    expect(root).toContain(`--primary: ${lightScheme.primary};`);
    expect(root).toContain(
      `--muted-foreground: ${lightScheme.mutedForeground};`
    );
    expect(root).toContain('--accent: var(--muted);');
    expect(root).toContain(`--secondary-text: ${lightScheme.secondaryText};`);
    expect(root).toContain('--card-foreground: var(--foreground);');
    expect(root).toContain('color-scheme: light;');
  });

  it('derives the Tailwind radius scale and sets spacing and font', () => {
    const root = ruleOf(css, ':root');

    expect(root).toContain('--radius: 0.5rem;');
    expect(root).toContain('--radius-lg: calc(var(--radius) * 1);');
    expect(root).toContain('--radius-xs: calc(var(--radius) * 0.25);');
    expect(root).toContain('--spacing: 0.25rem;');
    expect(root).toContain('--font-sans: InterVariable, sans-serif;');
  });

  it('renders the dark color scheme on the dark mode selector', () => {
    const dark = ruleOf(
      renderPreset(BasePreset, { darkModeSelector: '.night' }),
      '.night'
    );

    expect(dark).toContain('color-scheme: dark;');
    expect(dark).toContain(`--destructive: ${darkScheme.destructive};`);
    expect(dark).not.toContain('--color-pink-700:');
  });

  it('resolves references inside CSS values', () => {
    const preset = definePreset(BasePreset, {
      semantic: {
        colorScheme: {
          light: {
            ring: 'color-mix(in oklch, {primary} 50%, {primary.200})',
          },
        },
      },
    });

    expect(ruleOf(renderPreset(preset, OPTIONS), ':root')).toContain(
      '--ring: color-mix(in oklch, var(--primary) 50%, var(--primary-200));'
    );
  });

  it('renders explicit scales', () => {
    const preset = definePreset(BasePreset, {
      semantic: {
        info: {
          50: '#eef',
          100: '{sky.100}',
          200: '#ccf',
          300: '#bbf',
          400: '#aaf',
          500: '#99f',
          600: '#88f',
          700: '#77f',
          800: '#66f',
          900: '#55f',
          950: '#44f',
        },
      },
    });
    const root = ruleOf(renderPreset(preset, OPTIONS), ':root');

    expect(root).toContain('--info-50: #eef;');
    expect(root).toContain('--info-100: var(--color-sky-100);');
  });

  it('renders component tokens on the component host per color scheme', () => {
    const preset: ThemePreset = definePreset(BasePreset, {
      components: {
        testButton: {
          radius: '{radius.lg}',
          background: '{primary}',
          colorScheme: { dark: { background: '{primary.900}' } },
        },
      },
    });
    const rendered = renderPreset(preset, OPTIONS);

    expect(ruleOf(rendered, ':where(.vx-test-button)')).toContain(
      '--test-button-background: var(--primary);'
    );
    expect(ruleOf(rendered, ':where(.vx-test-button)')).toContain(
      '--test-button-radius: var(--radius-lg);'
    );
    expect(ruleOf(rendered, '.dark :where(.vx-test-button)')).toContain(
      '--test-button-background: var(--primary-900);'
    );
  });

  it('renders a preset scoped to a container', () => {
    const preset: ThemePreset = definePreset(BasePreset, {
      components: {
        testButton: {
          radius: '{radius.lg}',
          background: '{primary}',
          colorScheme: { dark: { background: '{primary.900}' } },
        },
      },
    });
    const rendered = renderPreset(preset, {
      rootSelector: '.my-theme',
      darkModeSelector: '.my-theme.dark',
    });

    expect(rendered).not.toContain(':root');
    expect(ruleOf(rendered, '.my-theme')).toContain(
      `--primary: ${lightScheme.primary};`
    );
    expect(ruleOf(rendered, '.my-theme.dark')).toContain('color-scheme: dark;');
    expect(ruleOf(rendered, '.my-theme :where(.vx-test-button)')).toContain(
      '--test-button-background: var(--primary);'
    );
    expect(
      ruleOf(rendered, '.my-theme.dark :where(.vx-test-button)')
    ).toContain('--test-button-background: var(--primary-900);');
  });

  it('renders the core component defaults', () => {
    expect(ruleOf(css, ':where(.vx-input)')).toContain(
      '--input-radius: var(--radius-md);'
    );
    expect(ruleOf(css, ':where(.vx-card)')).toContain(
      '--card-padding: 1.5rem;'
    );
    expect(ruleOf(css, '.dark :where(.vx-input)')).toContain(
      '--input-background: var(--card);'
    );
  });

  it('renders the defaults of the remaining components', () => {
    expect(ruleOf(css, ':where(.vx-select-button)')).toContain(
      '--select-button-option-radius: var(--radius-sm);'
    );
    expect(ruleOf(css, ':where(.vx-date-picker-calendar)')).toContain(
      '--date-picker-calendar-range-background: color-mix(in oklab, var(--primary) 15%, transparent);'
    );
    expect(ruleOf(css, ':where(.vx-table)')).toContain(
      '--table-row-selected-background: var(--selected);'
    );
    expect(ruleOf(css, ':where(.vx-sidebar)')).toContain(
      '--sidebar-width: 16rem;'
    );
  });

  it('rejects component tokens that collide with semantic tokens', () => {
    const preset = definePreset(BasePreset, {
      components: { card: { foreground: 'red' } as never },
    });

    expect(() => renderPreset(preset, OPTIONS)).toThrow(
      'Component token card.foreground collides with --card-foreground'
    );
  });

  it('rejects unknown references and palettes', () => {
    expect(() =>
      renderPreset(
        definePreset(BasePreset, {
          semantic: { colorScheme: { light: { primary: '{pink.750}' } } },
        }),
        OPTIONS
      )
    ).toThrow('Unknown token reference {pink.750}');
    expect(() =>
      renderPreset(
        definePreset(BasePreset, {
          components: { card: { radius: '{radius.huge}' } },
        }),
        OPTIONS
      )
    ).toThrow('Unknown token reference {radius.huge}');
    expect(() =>
      renderPreset(
        definePreset(BasePreset, { semantic: { primary: '{primary}' } }),
        OPTIONS
      )
    ).toThrow('Unknown palette {primary} for the primary scale');
  });
});
