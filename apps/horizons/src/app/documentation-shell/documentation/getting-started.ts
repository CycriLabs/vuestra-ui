import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoComponents } from '../../../components/demo-components';

const PROJECT_SNIPPET = `"build": {
  "options": {
    "styles": [
      {
        "input": "libs/styles/src/utilities.css",
        "bundleName": "utilities"
      },
      "apps/my-app/src/styles.css"
    ]
  }
}`;

const REFERENCE_SNIPPET = `/* apps/my-app/src/styles.css */
@reference "../../../libs/styles/src/utilities.css";

.app-top-bar {
  @apply bg-background/95 flex h-12 items-center border-b px-4;
}

.app-badge {
  @apply bg-primary text-primary-foreground dark:bg-primary-900;
}`;

const THEME_SNIPPET = `import { BUILT_IN_THEMES, provideTheme } from '@vuestra/styles';

export const appConfig: ApplicationConfig = {
  providers: [
    provideTheme({ themes: BUILT_IN_THEMES, defaultTheme: 'rose-red' }),
  ],
};`;

@Component({
  selector: 'getting-started',
  imports: [DemoComponents, RouterLink],
  template: `
    <demo-container>
      <demo-title>Getting Started</demo-title>
      <demo-description>
        Vuestra UI is a set of Angular libraries on Tailwind CSS 4:
        <code>&#64;vuestra/components</code> with the
        <code>vx-</code> components, <code>&#64;vuestra/pro</code> with the
        <code>vp-</code> components and <code>&#64;vuestra/styles</code> with
        the Tailwind setup, themes and design tokens. An app needs the
        stylesheet and a theme.
      </demo-description>

      <demo-section id="styles" title="1. Include the Styles">
        <p class="mb-4">
          Add <code>libs/styles/src/utilities.css</code> as the first entry of
          the <code>styles</code> in the app's <code>project.json</code>:
        </p>
        <docs-code-block language="json" [code]="projectSnippet" />
        <p class="mt-4">The stylesheet</p>
        <ul class="my-2 list-disc pl-5">
          <li>
            sets up Tailwind (theme, preflight and utilities) and its
            <code>dark:</code> variant for the <code>dark</code> class,
          </li>
          <li>
            registers the theme's color tokens as Tailwind colors, e.g.
            <code>bg-primary</code> or <code>text-muted-foreground</code>,
          </li>
          <li>includes the styles of the Angular CDK overlays,</li>
          <li>
            sets a few base styles: the border color, the body's background and
            text color, and links in the primary color without underline.
          </li>
        </ul>
        <p>
          Utilities and app styles are not in a cascade layer, so at equal
          specificity the later stylesheet wins. Listed first, the app's own
          stylesheets can override it. Tailwind finds the classes in the
          workspace's templates by itself; there is no configuration file.
        </p>
      </demo-section>

      <demo-section id="own-styles" title="2. Write Own Styles">
        <p class="mb-4">
          Prefer utility classes in templates. Where a stylesheet needs
          <code>&#64;apply</code>, reference <code>utilities.css</code> with a
          path relative to the stylesheet. <code>&#64;reference</code> only
          makes the utilities known and emits no CSS.
          <code>&#64;reference "tailwindcss"</code> is enough for Tailwind's own
          utilities, but doesn't know the theme colors such as
          <code>bg-primary</code>.
        </p>
        <docs-code-block language="css" [code]="referenceSnippet" />
      </demo-section>

      <demo-section id="theme" title="3. Provide a Theme">
        <p class="mb-4">
          The colors, radius, spacing and font come from the active theme.
          Register the themes in the app config:
        </p>
        <docs-code-block language="ts" [code]="themeSnippet" />
        <p class="mt-4">
          <a class="text-primary underline" routerLink="../theming">Theming</a>
          explains the tokens, own themes and dark mode.
        </p>
      </demo-section>

      <demo-section id="next" title="Next Steps">
        <ul class="list-disc pl-5">
          <li>
            <a class="text-primary underline" routerLink="../components"
              >Components Overview</a
            >
            lists all components with their docs.
          </li>
          <li>
            <a class="text-primary underline" routerLink="../typography"
              >Typography</a
            >
            shows the text sizes, weights and colors.
          </li>
        </ul>
      </demo-section>
    </demo-container>
  `,
})
export class GettingStarted {
  protected readonly projectSnippet = PROJECT_SNIPPET;
  protected readonly referenceSnippet = REFERENCE_SNIPPET;
  protected readonly themeSnippet = THEME_SNIPPET;
}
