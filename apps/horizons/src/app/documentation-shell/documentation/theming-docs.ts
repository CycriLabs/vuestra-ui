import { Component, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { RadioGroupImports } from '@eam-js/components/radio-group';
import { ConfigService } from '@eam-js/core/common';
import { DemoComponents } from '../../../components/demo-components';

const PRESET_SNIPPET = `import { BasePreset, definePreset, RADIUS_PRESETS } from '@eam-js/styles';

export const MyPreset = definePreset(BasePreset, RADIUS_PRESETS.lg, {
  semantic: {
    primary: '{teal}',
    colorScheme: {
      light: { primary: '{teal.700}', secondary: '{teal.100}' },
      dark: { primary: '{teal.500}', secondary: '{teal.900}' },
    },
  },
});`;

const PROVIDE_SNIPPET = `provideTheme({
  themes: [
    ...BUILT_IN_THEMES,
    { name: 'my-theme', displayName: 'My Theme', preset: MyPreset },
  ],
  defaultTheme: 'rose-red',
});`;

const CONFIG_SNIPPET = `export class AppTopBar {
  private readonly configService = inject(ConfigService);

  protected readonly themes = this.configService.themes;
  protected readonly selectedTheme = this.configService.theme;

  protected toggleDarkMode() {
    this.configService.toggleDarkMode();
  }

  protected selectTheme(themeName: string) {
    this.configService.setTheme(themeName);
  }
}`;

@Component({
  imports: [DemoComponents, Button, Icon, RadioGroupImports],
  template: `
    <demo-container>
      <demo-title>Theming</demo-title>
      <demo-description>
        All components are styled with CSS custom properties such as
        <code>--primary</code> or <code>--muted-foreground</code>. A theme is a
        preset defined in TypeScript that holds the values for light and dark
        mode. The active preset is rendered at runtime as values on
        <code>:root</code> and <code>.dark</code>, so switching the theme or the
        mode swaps the values and every component follows without further
        changes.
      </demo-description>

      <demo-section id="try-it" title="Try It">
        <div class="flex flex-col gap-4">
          <vx-radio-group
            [value]="selectedTheme()"
            (valueChange)="selectTheme($event)"
          >
            @for (theme of themes; track theme.name) {
              <vx-radio-button [value]="theme.name">
                {{ theme.displayName }}
              </vx-radio-button>
            }
          </vx-radio-group>

          <div>
            <button variant="outline" vxButton (click)="toggleDarkMode()">
              <vx-icon size="s">{{ darkModeIcon() }}</vx-icon>
              Toggle dark mode
            </button>
          </div>
        </div>
      </demo-section>

      <demo-section id="color-tokens" title="Color Tokens">
        <div class="grid grid-cols-2 gap-3 md:grid-cols-3">
          @for (token of colorTokens; track token) {
            <div class="flex items-center gap-3">
              <div
                class="h-10 w-10 shrink-0 rounded-lg border"
                [style.background-color]="'var(--' + token + ')'"
              ></div>
              <code class="text-sm">--{{ token }}</code>
            </div>
          }
        </div>
      </demo-section>

      <demo-section id="tailwind" title="Tailwind Utilities">
        <p class="mb-4">
          Every token is registered as a Tailwind color in
          <code>libs/styles/src/utilities.css</code>, so it can be used with any
          color utility by dropping the <code>--</code> prefix, e.g.
          <code>bg-primary</code>, <code>text-primary-foreground</code> or
          <code>border-destructive</code>. The primary, secondary and status
          colors also provide a full scale from <code>50</code> to
          <code>950</code>, e.g. <code>bg-success-50</code> or
          <code>text-primary-900</code>.
        </p>
        <div class="flex flex-wrap gap-3">
          <div class="bg-primary text-primary-foreground rounded-lg p-3">
            bg-primary text-primary-foreground
          </div>
          <div class="bg-secondary text-secondary-foreground rounded-lg p-3">
            bg-secondary text-secondary-foreground
          </div>
          <div class="bg-muted text-muted-foreground rounded-lg p-3">
            bg-muted text-muted-foreground
          </div>
        </div>
      </demo-section>

      <demo-section id="dark-mode" title="Dark Mode">
        <p>
          Dark mode is enabled by the <code>dark</code> class on the
          <code>html</code> element, which activates the
          <code>.dark</code> values of the current theme and Tailwind's
          <code>dark:</code> variant. <code>ConfigService</code> from
          <code>&#64;eam-js/core/common</code> toggles the class and keeps the
          choice in local storage.
        </p>
      </demo-section>

      <demo-section id="switching-themes" title="Switching Themes">
        <p class="mb-4">
          The available themes are registered with
          <code>provideTheme()</code> from <code>&#64;eam-js/styles</code>,
          which applies the default theme before the first render.
          <code>ConfigService.setTheme()</code> applies another theme through
          <code>ThemeService</code> and stores the selection in local storage.
        </p>
        <pre class="bg-muted overflow-x-auto rounded-lg p-4 text-sm">{{
          configSnippet
        }}</pre>
      </demo-section>

      <demo-section id="creating-themes" title="Creating a Theme">
        <ol class="flex list-decimal flex-col gap-4 pl-5">
          <li>
            <p class="mb-2">
              Derive a preset from <code>BasePreset</code> with
              <code>definePreset()</code>. Overrides are merged into the base,
              so only the differing tokens are needed. Values in braces
              reference palette colors (<code>&#123;teal.700&#125;</code>),
              scale shades (<code>&#123;primary.200&#125;</code>) or other
              tokens (<code>&#123;muted&#125;</code>), and the radius, density
              and font presets can be merged in as well:
            </p>
            <pre class="bg-muted overflow-x-auto rounded-lg p-4 text-sm">{{
              presetSnippet
            }}</pre>
          </li>
          <li>
            <p class="mb-2">Register it in the app config:</p>
            <pre class="bg-muted overflow-x-auto rounded-lg p-4 text-sm">{{
              provideSnippet
            }}</pre>
          </li>
        </ol>
      </demo-section>
    </demo-container>
  `,
})
export class ThemingDocs {
  private readonly configService = inject(ConfigService);

  protected readonly themes = this.configService.themes;
  protected readonly selectedTheme = this.configService.theme;
  protected readonly darkModeIcon = this.configService.darkModeIcon;

  protected readonly colorTokens = [
    'background',
    'foreground',
    'primary',
    'primary-foreground',
    'primary-50',
    'primary-900',
    'secondary',
    'secondary-foreground',
    'muted',
    'muted-foreground',
    'accent',
    'border',
    'card',
    'popover',
    'success',
    'warning',
    'destructive',
    'info',
  ];

  protected readonly presetSnippet = PRESET_SNIPPET;
  protected readonly provideSnippet = PROVIDE_SNIPPET;
  protected readonly configSnippet = CONFIG_SNIPPET;

  protected toggleDarkMode() {
    this.configService.toggleDarkMode();
  }

  protected selectTheme(themeName: string | null | undefined) {
    this.configService.setTheme(themeName);
  }
}
