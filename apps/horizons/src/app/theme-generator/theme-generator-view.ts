import { Clipboard } from '@angular/cdk/clipboard';
import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Label } from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { NotificationBox } from '@eam-js/components/notification';
import { Select } from '@eam-js/components/select';
import { SelectButtonImports } from '@eam-js/components/select-button';
import { TabImports } from '@eam-js/components/tabs';
import { ToastService } from '@eam-js/components/toast';
import {
  AppearanceService,
  BasePreset,
  DENSITY_PRESETS,
  definePreset,
  FONT_PRESETS,
  PaletteName,
  RADIUS_PRESETS,
  ThemeService,
} from '@eam-js/styles';
import { DocsCodeBlock } from '../../components/docs-code-block/docs-code-block';
import {
  BRAND_PALETTES,
  ColorSchemeName,
  ColorSchemeTokenName,
  ComponentName,
  designOverride,
  DensityPreset,
  emptyDesign,
  exportJson,
  exportTypeScript,
  FontPreset,
  RadiusPreset,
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
  private readonly clipboard = inject(Clipboard);
  private readonly toastService = inject(ToastService);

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

  protected readonly design = signal<ThemeDesign>(
    emptyDesign(
      this.appearance.theme() ?? this.themeService.theme() ?? 'rose-red'
    )
  );
  protected readonly error = signal<string | undefined>(undefined);

  private readonly baseTheme = computed(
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

    // the design is a preview only, so the selected theme returns on leave
    inject(DestroyRef).onDestroy(() => {
      const theme = this.appearance.theme();
      if (theme) {
        this.themeService.use(theme);
      }
    });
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

  protected copy(text: string): void {
    if (this.clipboard.copy(text)) {
      this.toastService.success({ message: 'Copied to the clipboard.' });
    }
  }
}
