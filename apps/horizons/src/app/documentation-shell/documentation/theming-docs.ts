import { Component, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { RadioGroupImports } from '@eam-js/components/radio-group';
import { ConfigService } from '@eam-js/core/common';
import { DemoComponents } from '../../../components/demo-components';

const THEME_SNIPPET = `:root {
  color-scheme: light;
  --background: oklch(100% 0 0);
  --foreground: oklch(14.5% 0 0);
  --primary: var(--color-sky-700);
  --primary-foreground: var(--color-white);
  --secondary: var(--color-blue-100);
  --secondary-foreground: var(--color-blue-700);
  /* ... */
}

.dark {
  color-scheme: dark;
  --background: oklch(14.5% 0 0);
  --foreground: oklch(98.5% 0 0);
  /* ... */
}`;

const PROJECT_SNIPPET = `"styles": [
  {
    "inject": false,
    "input": "libs/styles/src/lib/themes/my-theme.scss",
    "bundleName": "my-theme"
  }
]`;

const THEMES_SNIPPET = `export const THEMES: Theme[] = [
  // ...
  {
    name: 'my-theme',
    displayName: 'My Theme',
    isDark: false,
  },
];`;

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
        set of values for these properties, for light mode on
        <code>:root</code> and for dark mode on <code>.dark</code>. Switching
        the theme or the mode swaps the values, so every component follows
        without further changes.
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
          The default theme is part of the global styles. Every other theme is
          built as its own stylesheet bundle and loaded on demand by
          <code>ConfigService.setTheme()</code>, which also stores the selection
          in local storage.
        </p>
        <pre class="bg-muted overflow-x-auto rounded-lg p-4 text-sm">{{
          configSnippet
        }}</pre>
      </demo-section>

      <demo-section id="creating-themes" title="Creating a Theme">
        <ol class="flex list-decimal flex-col gap-4 pl-5">
          <li>
            <p class="mb-2">
              Add a stylesheet to <code>libs/styles/src/lib/themes</code> that
              overrides the tokens for light and dark mode:
            </p>
            <pre class="bg-muted overflow-x-auto rounded-lg p-4 text-sm">{{
              themeSnippet
            }}</pre>
          </li>
          <li>
            <p class="mb-2">
              Register it as a lazily loaded bundle in the
              <code>styles</code> of the app's <code>project.json</code>:
            </p>
            <pre class="bg-muted overflow-x-auto rounded-lg p-4 text-sm">{{
              projectSnippet
            }}</pre>
          </li>
          <li>
            <p class="mb-2">
              Add it to <code>THEMES</code> in
              <code>libs/core/common/src/lib/theming/themes.ts</code>; the
              <code>name</code> has to match the bundle name:
            </p>
            <pre class="bg-muted overflow-x-auto rounded-lg p-4 text-sm">{{
              themesSnippet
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

  protected readonly themeSnippet = THEME_SNIPPET;
  protected readonly projectSnippet = PROJECT_SNIPPET;
  protected readonly themesSnippet = THEMES_SNIPPET;
  protected readonly configSnippet = CONFIG_SNIPPET;

  protected toggleDarkMode() {
    this.configService.toggleDarkMode();
  }

  protected selectTheme(themeName: string | null | undefined) {
    this.configService.setTheme(themeName);
  }
}
