import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Label } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { NotificationBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { TabImports } from '@vuestra/components/tabs';
import {
  AppearanceService,
  BasePreset,
  DENSITY_PRESETS,
  DensityPreset,
  definePreset,
  FONT_PRESETS,
  FontPreset,
  PaletteName,
  RADIUS_PRESETS,
  RadiusPreset,
  ThemeService,
} from '@vuestra/styles';
import {
  COLORS_SECTIONS,
  ColorsPanel,
  ColorsScheme,
  injectScopedPresetStyle,
  renderScopedPreset,
} from '../../components/colors-panel/colors-panel';
import { DocsCodeBlock } from '../../components/docs-code-block/docs-code-block';
import {
  BRAND_PALETTES,
  ColorSchemeName,
  ColorSchemeTokenName,
  ComponentName,
  designOverride,
  emptyDesign,
  exportJson,
  exportTypeScript,
  SURFACE_PALETTES,
  ThemeDesign,
} from './theme-design';
import { ThemePreview } from './theme-preview';

const COLOR_SCHEME_TOKENS = Object.keys(
  BasePreset.semantic.colorScheme.light
) as ColorSchemeTokenName[];

const COMPONENTS = Object.entries(BasePreset.components).map(
  ([name, tokens]) => ({
    name: name as ComponentName,
    tokens: Object.keys(tokens).filter(token => token !== 'colorScheme'),
  })
);

const DESIGN_SCOPE = 'theme-generator-design';
const BASE_SCOPE = 'theme-generator-base';

function kebabCase(name: string): string {
  return name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
}

/**
 * Designs a theme on top of a built-in theme. The design is applied to the
 * whole app while the view is open, and exported as partial preset.
 */
@Component({
  selector: 'theme-generator-view',
  imports: [
    Button,
    ColorsPanel,
    DocsCodeBlock,
    Input,
    Label,
    NotificationBox,
    Select,
    SelectButtonImports,
    TabImports,
    ThemePreview,
  ],
  templateUrl: './theme-generator-view.html',
  host: {
    class: 'layout-content',
  },
})
export class ThemeGeneratorView {
  private readonly themeService = inject(ThemeService);
  private readonly appearance = inject(AppearanceService);

  protected readonly themes = this.themeService.themes;
  protected readonly colorSchemes: ColorSchemeName[] = ['light', 'dark'];
  protected readonly brandPalettes = BRAND_PALETTES;
  protected readonly surfacePalettes = SURFACE_PALETTES;
  protected readonly radiusPresets = Object.keys(RADIUS_PRESETS);
  protected readonly densityPresets = Object.keys(DENSITY_PRESETS);
  protected readonly fontPresets = Object.keys(FONT_PRESETS);
  protected readonly colorSchemeTokens = COLOR_SCHEME_TOKENS;
  protected readonly components = COMPONENTS;
  protected readonly kebabCase = kebabCase;
  protected readonly designScope = DESIGN_SCOPE;
  protected readonly baseScope = BASE_SCOPE;
  protected readonly colorsSections = COLORS_SECTIONS;
  protected readonly colorsSchemes: ColorsScheme[] = ['light', 'dark'];
  protected readonly previewOptions = [
    { label: 'Components', value: 'components' },
    { label: 'Colors', value: 'colors' },
  ];
  protected readonly previewMode = signal<'components' | 'colors'>(
    'components'
  );

  protected readonly design = signal<ThemeDesign>(
    emptyDesign(
      this.appearance.theme() ?? this.themeService.theme() ?? 'rose-red'
    )
  );
  protected readonly error = signal<string | undefined>(undefined);

  protected readonly baseTheme = computed(
    () =>
      this.themes.find(theme => theme.name === this.design().base) ??
      this.themes[0]
  );
  protected readonly preset = computed(() =>
    definePreset(this.baseTheme().preset, designOverride(this.design()))
  );
  protected readonly colorScheme = computed<ColorSchemeName>(() =>
    this.appearance.isDarkMode() ? 'dark' : 'light'
  );
  protected readonly typeScript = computed(() =>
    exportTypeScript(this.design(), this.baseTheme())
  );
  protected readonly json = computed(() => exportJson(this.design()));

  constructor() {
    // a theme picked in the top bar becomes the new base
    effect(() => {
      const theme = this.appearance.theme();
      untracked(() => this.setBase(theme ?? null));
    });

    // so do a radius and density picked there
    effect(() => {
      const { radius, density } = this.appearance.state();
      untracked(() =>
        this.design.update(design => ({
          ...design,
          radius: radius ?? design.radius,
          density: density ?? design.density,
        }))
      );
    });

    effect(() => {
      const preset = this.preset();
      untracked(() => {
        try {
          this.themeService.use(preset);
          this.error.set(undefined);
        } catch (error) {
          this.error.set((error as Error).message);
        }
      });
    });

    // the colors preview shows the design and its base theme in both color
    // schemes, rendered scoped next to the design applied to the page
    const colorsStyle = injectScopedPresetStyle('theme-generator-colors');
    effect(() => {
      try {
        colorsStyle.textContent = [
          renderScopedPreset(this.preset(), DESIGN_SCOPE),
          renderScopedPreset(this.baseTheme().preset, BASE_SCOPE),
        ].join('\n');
      } catch {
        // keeps the last valid design, the error is shown by the effect above
      }
    });

    // the design is a preview only, so the selected theme returns on leave
    inject(DestroyRef).onDestroy(() => this.appearance.restore());
  }

  protected setBase(base: string | null): void {
    if (base) {
      this.design.update(design => ({ ...design, base }));
    }
  }

  protected setChoice(
    choice: 'primary' | 'secondary' | 'surface' | 'radius' | 'density' | 'font',
    value: PaletteName | RadiusPreset | DensityPreset | FontPreset | null
  ): void {
    this.design.update(design => ({ ...design, [choice]: value ?? undefined }));
  }

  protected setToken(
    scheme: ColorSchemeName,
    token: ColorSchemeTokenName,
    event: Event
  ): void {
    const value = (event.target as HTMLInputElement).value;
    this.design.update(design => ({
      ...design,
      colorScheme: {
        ...design.colorScheme,
        [scheme]: { ...design.colorScheme[scheme], [token]: value },
      },
    }));
  }

  protected setComponentToken(
    component: ComponentName,
    token: string,
    event: Event
  ): void {
    const value = (event.target as HTMLInputElement).value;
    this.design.update(design => ({
      ...design,
      components: {
        ...design.components,
        [component]: { ...design.components[component], [token]: value },
      },
    }));
  }

  protected componentToken(component: ComponentName, token: string): string {
    const tokens = this.preset().components[component] as
      | Record<string, string>
      | undefined;
    return tokens?.[token] ?? '';
  }

  protected setColorScheme(scheme: ColorSchemeName | null): void {
    if (scheme && scheme !== this.colorScheme()) {
      this.appearance.toggleDarkMode();
    }
  }

  protected reset(): void {
    this.design.set(emptyDesign(this.design().base));
  }
}
