import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { AppearanceService } from '@vuestra/styles';
import {
  COLORS_SECTIONS,
  ColorsPanel,
  ColorsScheme,
  injectScopedPresetStyle,
  renderScopedPreset,
} from '../../../components/colors-panel/colors-panel';
import { DemoComponents } from '../../../components/demo-components';

/** The CSS class a theme is rendered on. */
function scopeClass(theme: string): string {
  return `colors-theme-${theme}`;
}

/**
 * Compares the colors of all registered themes side by side. Every theme is
 * rendered scoped to its own class (`renderPreset` with `rootSelector`), so
 * the panels don't depend on the active theme.
 */
@Component({
  imports: [ColorsPanel, DemoComponents, RouterLink, SelectButtonImports],
  template: `
    <demo-container>
      <demo-title>Colors</demo-title>
      <demo-description>
        The colors of the built-in themes side by side, in light and dark mode:
        the color scales, the semantic tokens, text on the page, colored
        surfaces and components with own dark-mode colors. See
        <a class="text-primary underline" routerLink="../theming">Theming</a>
        for how the tokens are defined.
      </demo-description>

      <vx-select-button
        aria-label="Color scheme"
        bindLabel="label"
        bindValue="value"
        class="w-fit"
        [items]="schemeOptions"
        [(value)]="schemeFilter"
      />

      @for (section of sections; track section.id) {
        <demo-section [id]="section.id" [title]="section.title">
          <div class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            @for (theme of themes; track theme.name) {
              <div class="flex min-w-0 flex-col gap-2">
                <span class="text-sm font-medium">{{ theme.displayName }}</span>
                @for (scheme of schemes(); track scheme) {
                  <colors-panel
                    [scheme]="scheme"
                    [scope]="scopeClass(theme.name)"
                    [section]="section.id"
                  />
                }
              </div>
            }
          </div>
        </demo-section>
      }

      <p class="text-muted-foreground text-sm">
        Tailwind's <code>dark:</code> variant follows the page's
        <code>dark</code> class, so on a dark page the few <code>dark:</code>
        utilities of components also apply in the light panels.
      </p>
    </demo-container>
  `,
})
export class ColorsDocs {
  protected readonly themes = inject(AppearanceService).themes;
  protected readonly sections = COLORS_SECTIONS;
  protected readonly scopeClass = scopeClass;
  protected readonly schemeOptions = [
    { label: 'Both', value: 'both' },
    { label: 'Light', value: 'light' },
    { label: 'Dark', value: 'dark' },
  ];
  protected readonly schemeFilter = signal<'both' | ColorsScheme>('both');
  protected readonly schemes = computed<ColorsScheme[]>(() => {
    const filter = this.schemeFilter();
    return filter === 'both' ? ['light', 'dark'] : [filter];
  });

  constructor() {
    injectScopedPresetStyle('colors-docs-themes').textContent = this.themes
      .map(theme => renderScopedPreset(theme.preset, scopeClass(theme.name)))
      .join('\n');
  }
}
