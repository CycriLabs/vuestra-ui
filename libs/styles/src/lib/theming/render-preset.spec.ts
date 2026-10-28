import { definePreset } from './define-preset';
import { BasePreset } from './presets/base';
import { renderPreset } from './render-preset';
import { ThemePreset, TokenValue } from './tokens';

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
    expect(root).toContain('--primary-200: var(--color-pink-200);');
    expect(root).toContain('--success-50: var(--color-emerald-50);');
    expect(root).toContain('--primary: var(--color-pink-700);');
    expect(root).toContain('--muted-foreground: oklch(0.556 0 0);');
    expect(root).toContain('--accent: var(--muted);');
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
    expect(dark).toContain('--destructive: var(--color-red-600);');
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
          radius: '{radius}',
          background: '{primary}',
          colorScheme: { dark: { background: '{primary.900}' } },
        },
      },
    });

    expect(() => renderPreset(preset, OPTIONS)).toThrow(
      'Unknown token reference {radius}'
    );

    const valid = definePreset(preset, {
      components: { testButton: { radius: '0.25rem' } },
    });
    const rendered = renderPreset(valid, OPTIONS);

    expect(ruleOf(rendered, ':where(.vx-test-button)')).toContain(
      '--test-button-background: var(--primary);'
    );
    expect(ruleOf(rendered, ':where(.vx-test-button)')).toContain(
      '--test-button-radius: 0.25rem;'
    );
    expect(ruleOf(rendered, '.dark :where(.vx-test-button)')).toContain(
      '--test-button-background: var(--primary-900);'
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
        definePreset(BasePreset, { semantic: { primary: '{primary}' } }),
        OPTIONS
      )
    ).toThrow('Unknown palette {primary} for the primary scale');
  });
});
