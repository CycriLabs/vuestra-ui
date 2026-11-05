import { DOCUMENT } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { NotificationBox } from '@vuestra/components/notification';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { AppearanceService, renderPreset } from '@vuestra/styles';
import { DemoComponents } from '../../../components/demo-components';

type Scheme = 'light' | 'dark';
type Section = 'scales' | 'tokens' | 'text' | 'surfaces' | 'components';

const SCALES = [
  'primary',
  'secondary',
  'success',
  'warning',
  'destructive',
  'info',
];
const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const TOKENS = [
  'background',
  'foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'secondary-text',
  'muted',
  'muted-foreground',
  'accent',
  'card',
  'popover',
  'border',
  'input',
  'ring',
  'success',
  'warning',
  'destructive',
  'info',
];
const TEXT = [
  'text-foreground',
  'text-muted-foreground',
  'text-primary',
  'text-secondary',
  'text-success',
  'text-warning',
  'text-destructive',
  'text-info',
];
const SURFACES = [
  { label: 'bg-primary', classes: 'bg-primary text-primary-foreground' },
  {
    label: 'bg-secondary',
    classes: 'bg-secondary text-secondary-foreground',
  },
  { label: 'bg-muted', classes: 'bg-muted text-muted-foreground' },
  { label: 'bg-card', classes: 'bg-card text-card-foreground border' },
];
const BUTTONS = ['default', 'secondary', 'outline', 'destructive'] as const;
const NOTIFICATIONS = ['info', 'success', 'warning', 'error'] as const;
const TAGS: TagVariant[] = [
  'default',
  'primary',
  'secondary',
  'info',
  'success',
  'warning',
  'error',
];

/** The CSS class a theme is rendered on, see {@link ColorsDocs}. */
function scopeClass(theme: string): string {
  return `colors-theme-${theme}`;
}

/** One section of the page in one theme and color scheme. */
@Component({
  selector: 'colors-panel',
  imports: [Button, NotificationBox, Tag],
  template: `
    <div
      class="bg-background text-foreground flex h-full flex-col gap-2 rounded-lg border p-3 text-sm"
      [class]="scope()"
      [class.dark]="scheme() === 'dark'"
    >
      @switch (section()) {
        @case ('scales') {
          @for (scale of scales; track scale) {
            <div class="flex flex-col gap-1">
              <span class="text-muted-foreground text-xs">{{ scale }}</span>
              <div class="flex">
                @for (shade of shades; track shade) {
                  <div
                    class="h-5 min-w-0 flex-1 first:rounded-s last:rounded-e"
                    [style.background-color]="
                      'var(--' + scale + '-' + shade + ')'
                    "
                    [title]="scale + '-' + shade"
                  ></div>
                }
              </div>
            </div>
          }
        }
        @case ('tokens') {
          @for (token of tokens; track token) {
            <div class="flex items-center gap-2">
              <div
                class="size-5 shrink-0 rounded border"
                [style.background-color]="'var(--' + token + ')'"
              ></div>
              <span class="truncate text-xs">{{ token }}</span>
            </div>
          }
        }
        @case ('text') {
          @for (classes of text; track classes) {
            <span [class]="classes">{{ classes }}</span>
          }
        }
        @case ('surfaces') {
          @for (surface of surfaces; track surface.label) {
            <div class="rounded-md px-3 py-2" [class]="surface.classes">
              {{ surface.label }}
            </div>
          }
        }
        @case ('components') {
          <div class="flex flex-wrap gap-2">
            @for (variant of buttons; track variant) {
              <button size="sm" type="button" vxButton [variant]="variant">
                {{ variant }}
              </button>
            }
          </div>
          @for (type of notifications; track type) {
            <vx-notification-box [type]="type">{{ type }}</vx-notification-box>
          }
          <div class="flex flex-wrap gap-1">
            @for (variant of tags; track variant) {
              <vx-tag [variant]="variant">{{ variant }}</vx-tag>
            }
          </div>
        }
      }
    </div>
  `,
  host: { class: 'block' },
})
export class ColorsPanel {
  readonly theme = input.required<string>();
  readonly scheme = input.required<Scheme>();
  readonly section = input.required<Section>();

  protected readonly scales = SCALES;
  protected readonly shades = SHADES;
  protected readonly tokens = TOKENS;
  protected readonly text = TEXT;
  protected readonly surfaces = SURFACES;
  protected readonly buttons = BUTTONS;
  protected readonly notifications = NOTIFICATIONS;
  protected readonly tags = TAGS;

  protected readonly scope = computed(() => scopeClass(this.theme()));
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
                    [section]="section.id"
                    [theme]="theme.name"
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
  protected readonly sections: { id: Section; title: string }[] = [
    { id: 'scales', title: 'Color Scales' },
    { id: 'tokens', title: 'Color Tokens' },
    { id: 'text', title: 'Text' },
    { id: 'surfaces', title: 'Surfaces' },
    { id: 'components', title: 'Components' },
  ];
  protected readonly schemeOptions = [
    { label: 'Both', value: 'both' },
    { label: 'Light', value: 'light' },
    { label: 'Dark', value: 'dark' },
  ];
  protected readonly schemeFilter = signal<'both' | Scheme>('both');

  constructor() {
    const document = inject(DOCUMENT);
    const style = document.createElement('style');
    style.id = 'colors-docs-themes';
    style.textContent = this.themes
      .map(theme =>
        renderPreset(theme.preset, {
          rootSelector: `.${scopeClass(theme.name)}`,
          darkModeSelector: `.${scopeClass(theme.name)}.dark`,
        })
      )
      .join('\n');
    // after the active theme's style, so the scoped rules win the ties
    document.head.appendChild(style);
    inject(DestroyRef).onDestroy(() => style.remove());
  }

  protected readonly schemes = computed<Scheme[]>(() => {
    const filter = this.schemeFilter();
    return filter === 'both' ? ['light', 'dark'] : [filter];
  });
}
