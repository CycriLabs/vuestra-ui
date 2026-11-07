import { Component, inject } from '@angular/core';
import { AppearanceMenu } from '@vuestra/components/appearance-menu';
import { AppearanceService } from '@vuestra/styles';
import { DemoComponents } from '../../../../components/demo-components';

const USAGE_EXAMPLE = `import { AppearanceMenu } from '@vuestra/components/appearance-menu';

@Component({
  imports: [AppearanceMenu],
  template: \`<vx-appearance-menu />\`,
})
export class AppTopBar {}`;

@Component({
  imports: [AppearanceMenu, DemoComponents],
  template: `
    <demo-container>
      <demo-title>Appearance Menu Component</demo-title>
      <demo-description>
        <code>vx-appearance-menu</code> is a button that opens a menu to switch
        the theme, the color scheme, the radius and the density. Each theme
        shows its primary color. The choices go to the
        <code>AppearanceService</code>, which applies them to the whole app and
        keeps them in local storage.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <div class="flex items-center gap-4">
          <vx-appearance-menu />
          <p class="text-muted-foreground text-sm">
            Theme: {{ appearance.theme() }} · Color scheme:
            {{ appearance.colorScheme() }} · Radius: {{ appearance.radius() }} ·
            Density: {{ appearance.density() }}
          </p>
        </div>
      </demo-section>

      <demo-section id="setup" title="Setup">
        <p class="mb-2 text-sm">
          Add it to the top bar of an app that registers its themes with
          <code>provideTheme()</code>. Set <code>label</code> to change the
          accessible name of the button, <em>Appearance</em> by default.
        </p>
        <docs-code-block language="ts" [code]="usageExample" />
      </demo-section>
    </demo-container>
  `,
})
export class AppearanceMenuDocs {
  protected readonly appearance = inject(AppearanceService);
  protected readonly usageExample = USAGE_EXAMPLE;
}
