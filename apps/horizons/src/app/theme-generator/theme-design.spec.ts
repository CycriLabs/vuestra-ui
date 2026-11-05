import {
  BUILT_IN_THEMES,
  definePreset,
  renderPreset,
  ThemeDefinition,
} from '@vuestra/styles';
import {
  compact,
  designOverride,
  emptyDesign,
  exportJson,
  exportTypeScript,
  ThemeDesign,
} from './theme-design';

const AZURE_BLUE = BUILT_IN_THEMES.find(
  theme => theme.name === 'azure-blue'
) as ThemeDefinition;

describe('theme design', () => {
  it('exports nothing for an untouched design', () => {
    expect(compact(designOverride(emptyDesign('azure-blue')))).toEqual({});
  });

  it('merges palettes, partial presets and token overrides', () => {
    const design: ThemeDesign = {
      ...emptyDesign('azure-blue'),
      primary: 'teal',
      surface: 'slate',
      radius: 'lg',
      colorScheme: { light: { ring: '{teal.500}', muted: ' ' }, dark: {} },
      components: { button: { radius: '9999px', fontWeight: '' } },
    };
    const override = compact(designOverride(design));

    expect(override.semantic?.primary).toBe('{teal}');
    expect(override.semantic?.secondary).toBe('{teal}');
    expect(override.semantic?.radius).toBe('0.75rem');
    expect(override.semantic?.colorScheme?.light).toMatchObject({
      primary: '{teal.700}',
      background: '{white}',
      foreground: '{slate.950}',
      ring: '{teal.500}',
    });
    expect(override.semantic?.colorScheme?.light?.muted).toBe('{slate.100}');
    expect(override.components).toEqual({
      button: { radius: '9999px' },
    });
  });

  it('sets only the secondary colors without a primary palette', () => {
    const override = compact(
      designOverride({ ...emptyDesign('rose-red'), secondary: 'amber' })
    );

    expect(override.semantic?.primary).toBeUndefined();
    expect(override.semantic?.secondary).toBe('{amber}');
    expect(override.semantic?.colorScheme?.light?.secondary).toBe(
      '{amber.200}'
    );
    expect(override.semantic?.colorScheme?.dark?.secondary).toBe('{amber.900}');
  });

  it('renders a valid preset', () => {
    const design: ThemeDesign = {
      ...emptyDesign('azure-blue'),
      primary: 'violet',
      surface: 'zinc',
      density: 'compact',
      font: 'system',
    };

    expect(() =>
      renderPreset(definePreset(AZURE_BLUE.preset, designOverride(design)), {
        darkModeSelector: '.dark',
      })
    ).not.toThrow();
  });

  it('exports the override as JSON with its base theme', () => {
    const json = JSON.parse(
      exportJson({ ...emptyDesign('azure-blue'), radius: 'none' })
    );

    expect(json).toEqual({
      extends: 'azure-blue',
      override: { semantic: { radius: '0' } },
    });
  });

  it('exports the override as definePreset snippet', () => {
    const snippet = exportTypeScript(
      {
        ...emptyDesign('azure-blue'),
        radius: 'none',
        font: 'system',
        components: { tag: { radius: "4px 'x'" } },
      },
      AZURE_BLUE
    );

    expect(snippet)
      .toBe(`import { AzureBlue, definePreset } from '@vuestra/styles';

export const MyTheme = definePreset(AzureBlue, {
  semantic: {
    radius: '0',
    font: {
      sans: 'ui-sans-serif, system-ui, sans-serif',
    },
  },
  components: {
    tag: {
      radius: '4px \\'x\\'',
    },
  },
});
`);
  });
});
