import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { RadioGroupImports } from '@vuestra/components/radio-group';
import { AppearanceService, BasePreset } from '@vuestra/styles';
import { DemoComponents } from '../../../components/demo-components';
import {
  AUGMENTATION_SNIPPET,
  APPEARANCE_SNIPPET,
  CSS_SNIPPET,
  LAYERS_SNIPPET,
  PRESET_SNIPPET,
  PROVIDE_SNIPPET,
  SERVICE_SNIPPET,
} from './theming-snippets';

function kebabCase(name: string): string {
  return name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`);
}

@Component({
  imports: [DemoComponents, Button, Icon, RadioGroupImports, RouterLink],
  template: `
    <demo-container>
      <demo-title>Theming</demo-title>
      <demo-description>
        A theme is a preset defined in TypeScript. It holds the values of all
        design tokens for light and dark mode. The active preset is rendered at
        runtime as CSS custom properties, so switching the theme or the mode
        swaps the values and every component follows. Use the
        <a class="underline" routerLink="/theme-generator">Theme Generator</a>
        to design a preset interactively.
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

      <demo-section id="token-layers" title="Token Layers">
        <p class="mb-4">
          A preset has three layers, each building on the one before:
        </p>
        <ul class="mb-4 flex list-disc flex-col gap-2 pl-5">
          <li>
            <strong>Primitive</strong> tokens are the raw colors: Tailwind's
            palettes such as <code>pink</code> or <code>slate</code>, plus
            <code>black</code> and <code>white</code>. They are rendered as
            <code>--color-pink-700</code> and so on.
          </li>
          <li>
            <strong>Semantic</strong> tokens give colors a purpose. The scales
            <code>primary</code>, <code>secondary</code>, <code>success</code>,
            <code>warning</code>, <code>destructive</code> and
            <code>info</code> provide shades from 50 to 950. The color scheme
            holds the tokens per mode, e.g. <code>background</code>,
            <code>primary</code> or <code>mutedForeground</code>. The base
            <code>radius</code>, <code>spacing</code> and
            <code>font</code> adapt Tailwind's utilities.
          </li>
          <li>
            <strong>Component</strong> tokens describe the shape and surface of
            a single component, such as the radius of a button or the background
            of an input. They default to semantic tokens.
          </li>
        </ul>
        <docs-code-block language="ts" [code]="layersSnippet" />
      </demo-section>

      <demo-section id="references" title="References">
        <p>
          A token value is plain CSS or CSS containing references in braces,
          which resolve to the custom property of another token:
        </p>
        <ul class="mt-2 flex list-disc flex-col gap-1 pl-5">
          <li>
            <code>&#123;pink.700&#125;</code>, <code>&#123;white&#125;</code>:
            primitive colors
          </li>
          <li>
            <code>&#123;primary.200&#125;</code>: a shade of a semantic scale
          </li>
          <li>
            <code>&#123;primary&#125;</code>,
            <code>&#123;mutedForeground&#125;</code>: color scheme tokens
          </li>
          <li>
            <code>&#123;radius&#125;</code>, <code>&#123;radius.md&#125;</code>:
            the base radius and Tailwind's radius sizes
          </li>
        </ul>
        <p class="mt-2">
          References also work inside CSS, e.g.
          <code>color-mix(in oklab, &#123;ring&#125; 50%, transparent)</code>.
          An unknown reference fails when the preset is applied.
        </p>
      </demo-section>

      <demo-section id="color-tokens" title="Color Tokens">
        <p>
          <a class="text-primary underline" routerLink="../colors">Colors</a>
          shows the color scales and tokens of all built-in themes side by side,
          in light and dark mode.
        </p>
      </demo-section>

      <demo-section id="tailwind" title="Tailwind Utilities">
        <p class="mb-4">
          Every color token is registered as a Tailwind color in
          <code>libs/styles/src/utilities.css</code>, so it can be used with any
          color utility by dropping the <code>--</code> prefix, e.g.
          <code>bg-primary</code>, <code>text-primary-foreground</code> or
          <code>border-destructive</code>. The scales are available as
          <code>bg-success-50</code> or <code>text-primary-900</code>. Radius
          and spacing utilities such as <code>rounded-md</code> or
          <code>p-4</code> derive from the preset's <code>radius</code> and
          <code>spacing</code>. Text colors are the exception:
          <code>text-primary</code>, <code>text-secondary</code>,
          <code>text-success</code>, <code>text-warning</code>,
          <code>text-destructive</code> and <code>text-info</code> use the
          <code>*-text</code> tokens (e.g. <code>primary-text</code>), as the
          fills are too light or too dark for text on the page. The fills stay
          available as backgrounds and borders.
        </p>
        <p class="mb-4">
          The stylesheet also sets a few base styles from the tokens: borders
          default to <code>border</code>, focus outlines to <code>ring</code>,
          the body uses <code>background</code> and <code>foreground</code>, and
          links are shown in <code>primary-text</code> without underline.
          <a class="text-primary underline" routerLink="../getting-started"
            >Getting Started</a
          >
          shows how an app includes it.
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

      <demo-section id="component-tokens" title="Component Tokens">
        <p class="mb-4">
          Component tokens are rendered as
          <code>--&lt;component&gt;-&lt;token&gt;</code> on the component's host
          class <code>vx-&lt;component&gt;</code>. Variant colors, e.g. of a
          destructive button, come from the semantic tokens. The core components
          provide these tokens:
        </p>
        <div class="mb-4 grid gap-3 md:grid-cols-2">
          @for (component of componentTokens; track component.name) {
            <div class="flex flex-col gap-1">
              <span class="font-mono font-semibold"
                >.vx-{{ component.name }}</span
              >
              <div class="flex flex-wrap gap-x-3 gap-y-1">
                @for (token of component.tokens; track token) {
                  <span class="text-muted-foreground font-mono text-sm">{{
                    token
                  }}</span>
                }
              </div>
            </div>
          }
        </div>
        <p class="mb-2">
          Further components add their tokens through module augmentation:
        </p>
        <docs-code-block language="ts" [code]="augmentationSnippet" />
      </demo-section>

      <demo-section id="creating-themes" title="Creating a Theme">
        <ol class="flex list-decimal flex-col gap-4 pl-5">
          <li>
            <p class="mb-2">
              Derive a preset from <code>BasePreset</code> or a built-in theme
              with <code>definePreset()</code>. The overrides are deep-merged in
              order, so only the differing tokens are needed, for light and dark
              mode separately. <code>brandColors()</code> and
              <code>surfaceColors()</code> derive the brand and surface colors
              from palettes, <code>secondaryColors()</code> only the secondary
              color (a light shade in light mode, a dark one in dark mode). The
              base preset takes the shades from the scales, e.g.
              <code>{{ '{primary.400}' }}</code> as primary text in dark mode,
              so a new palette carries over to text, focus ring and status
              colors, and <code>RADIUS_PRESETS</code>,
              <code>DENSITY_PRESETS</code> and <code>FONT_PRESETS</code> provide
              partial presets to merge in:
            </p>
            <docs-code-block language="ts" [code]="presetSnippet" />
          </li>
          <li>
            <p class="mb-2">Register it in the app config:</p>
            <docs-code-block language="ts" [code]="provideSnippet" />
          </li>
        </ol>
        <p class="mt-4">
          The
          <a class="underline" routerLink="/theme-generator">Theme Generator</a>
          exports a design as such a <code>definePreset()</code> call or as
          JSON.
        </p>
      </demo-section>

      <demo-section id="switching-themes" title="Switching Themes">
        <p class="mb-4">
          <code>provideTheme()</code> from
          <code>&#64;vuestra/styles</code> applies the default theme before the
          first render, also on the server. <code>ThemeService</code> applies a
          registered theme by name or any preset directly, and merges partial
          updates into the active preset:
        </p>
        <docs-code-block class="mb-4" language="ts" [code]="serviceSnippet" />
        <p class="mb-4">
          In the apps, <code>AppearanceService</code> switches the theme and
          merges the chosen radius and density presets into it. It keeps the
          choice in local storage, and an unset option keeps the value of the
          theme:
        </p>
        <docs-code-block
          class="mb-4"
          language="ts"
          [code]="appearanceSnippet"
        />
        <p>
          The
          <a
            class="underline"
            routerLink="/documentation/components/appearance-menu"
            >appearance menu</a
          >
          offers these choices in the top bar.
        </p>
      </demo-section>

      <demo-section id="dark-mode" title="Dark Mode">
        <p>
          Dark mode is enabled by the <code>dark</code> class on the
          <code>html</code> element, which activates the dark color scheme of
          the current theme and Tailwind's <code>dark:</code> variant. Another
          selector can be set with the <code>darkModeSelector</code> option of
          <code>provideTheme()</code>. <code>AppearanceService</code> toggles
          the class and keeps the choice in local storage. Its color scheme is
          <code>light</code>, <code>dark</code> or <code>auto</code>, which
          follows <code>prefers-color-scheme</code> of the operating system.
        </p>
      </demo-section>

      <demo-section id="css-output" title="CSS Output">
        <p class="mb-4">
          The preset is rendered into a
          <code>&lt;style id="vx-theme"&gt;</code> element in the
          <code>theme</code> cascade layer. Unlayered application CSS therefore
          always wins over the theme, and component tokens use
          <code>:where()</code>, so a single class overrides them, e.g.
          <code>[--button-radius:0]</code>:
        </p>
        <docs-code-block language="css" [code]="cssSnippet" />
      </demo-section>
    </demo-container>
  `,
})
export class ThemingDocs {
  private readonly appearance = inject(AppearanceService);

  protected readonly themes = this.appearance.themes;
  protected readonly selectedTheme = this.appearance.theme;
  protected readonly darkModeIcon = this.appearance.darkModeIcon;

  protected readonly componentTokens = Object.entries(
    BasePreset.components
  ).map(([name, tokens]) => ({
    name: kebabCase(name),
    tokens: Object.keys(tokens)
      .filter(token => token !== 'colorScheme')
      .map(kebabCase),
  }));

  protected readonly layersSnippet = LAYERS_SNIPPET;
  protected readonly presetSnippet = PRESET_SNIPPET;
  protected readonly provideSnippet = PROVIDE_SNIPPET;
  protected readonly serviceSnippet = SERVICE_SNIPPET;
  protected readonly appearanceSnippet = APPEARANCE_SNIPPET;
  protected readonly augmentationSnippet = AUGMENTATION_SNIPPET;
  protected readonly cssSnippet = CSS_SNIPPET;

  protected toggleDarkMode() {
    this.appearance.toggleDarkMode();
  }

  protected selectTheme(themeName: string | null | undefined) {
    this.appearance.setTheme(themeName);
  }
}
