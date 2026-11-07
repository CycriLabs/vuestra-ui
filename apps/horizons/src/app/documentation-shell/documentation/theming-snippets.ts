export const LAYERS_SNIPPET = `export const BasePreset: ThemePreset = {
  // Tailwind's palettes as oklch values, plus black and white
  primitive: { ...PALETTES, black: '#000', white: '#fff' },
  semantic: {
    // color scales from 50 to 950, here taken from whole palettes
    primary: '{pink}',
    success: '{emerald}',
    // base radius, spacing and font that Tailwind's utilities derive from
    radius: '0.5rem',
    spacing: '0.25rem',
    font: { sans: 'InterVariable, sans-serif' },
    colorScheme: {
      // shades come from the scales, so a new palette carries over
      light: { background: 'oklch(100% 0 0)', primary: '{primary.700}', ... },
      dark: { primary: '{primary.700}', primaryText: '{primary.400}', ... },
    },
  },
  components: {
    button: { radius: '{radius.md}', fontWeight: '500', ... },
    input: {
      background: '{background}',
      colorScheme: { dark: { background: 'color-mix(in oklab, {input} 30%, transparent)' } },
    },
  },
};`;

export const PRESET_SNIPPET = `import {
  AzureBlue,
  brandColors,
  definePreset,
  RADIUS_PRESETS,
  surfaceColors,
} from '@vuestra/styles';

export const MyPreset = definePreset(
  AzureBlue,
  brandColors('teal', 'amber'),
  surfaceColors('slate'),
  RADIUS_PRESETS.lg,
  {
    semantic: {
      colorScheme: {
        dark: { primary: '{primary.600}' },
      },
    },
    components: {
      button: { radius: '9999px' },
      card: { padding: '1rem' },
    },
  }
);`;

export const PROVIDE_SNIPPET = `provideTheme({
  themes: [
    ...BUILT_IN_THEMES,
    { name: 'my-theme', displayName: 'My Theme', preset: MyPreset },
  ],
  defaultTheme: 'rose-red',
});`;

export const APPEARANCE_SNIPPET = `export class AppTopBar {
  private readonly appearance = inject(AppearanceService);

  protected readonly themes = this.appearance.themes;
  protected readonly selectedTheme = this.appearance.theme;

  protected toggleDarkMode() {
    this.appearance.toggleDarkMode();
  }

  protected selectTheme(themeName: string) {
    this.appearance.setTheme(themeName);
  }
}`;

export const SERVICE_SNIPPET = `const themeService = inject(ThemeService);

themeService.use('azure-blue');
themeService.use(MyPreset);
themeService.update({ semantic: { radius: '0' } });`;

export const AUGMENTATION_SNIPPET = `declare module '@vuestra/styles' {
  interface ComponentTokenMap {
    floorPlan: { gridColor: TokenValue };
  }
}

const preset = definePreset(BasePreset, {
  components: { floorPlan: { gridColor: '{muted}' } },
});

// rendered as --floor-plan-grid-color on .vx-floor-plan
host: { class: 'vx-floor-plan' }`;

export const CSS_SNIPPET = `@layer theme {
  :root {
    --color-pink-700: oklch(52.5% 0.223 3.958);
    --primary-700: var(--color-pink-700);
    --radius: 0.5rem;
    --radius-md: calc(var(--radius) * 0.75);
    --primary: var(--color-pink-700);
  }
  .dark {
    --background: oklch(14.5% 0 0);
  }
  :where(.vx-button) {
    --button-radius: var(--radius-md);
  }
}`;
