import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, inject, input } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { NotificationBox } from '@vuestra/components/notification';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { renderPreset, ThemePreset } from '@vuestra/styles';

export type ColorsScheme = 'light' | 'dark';
export type ColorsSection =
  | 'scales'
  | 'tokens'
  | 'text'
  | 'surfaces'
  | 'components';

export const COLORS_SECTIONS: { id: ColorsSection; title: string }[] = [
  { id: 'scales', title: 'Color Scales' },
  { id: 'tokens', title: 'Color Tokens' },
  { id: 'text', title: 'Text' },
  { id: 'surfaces', title: 'Surfaces' },
  { id: 'components', title: 'Components' },
];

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
  'primary-text',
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
  'success-text',
  'warning',
  'warning-text',
  'destructive',
  'destructive-text',
  'info',
  'info-text',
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

/** Renders a preset scoped to the elements with the class `scope`. */
export function renderScopedPreset(preset: ThemePreset, scope: string): string {
  return renderPreset(preset, {
    rootSelector: `.${scope}`,
    darkModeSelector: `.${scope}.dark`,
  });
}

/**
 * Appends a style element for scoped presets to the document head, removed
 * when the injection context is destroyed. Appended after the active theme's
 * style, so the scoped rules win the ties.
 */
export function injectScopedPresetStyle(id: string): HTMLStyleElement {
  const document = inject(DOCUMENT);
  const style = document.createElement('style');
  style.id = id;
  document.head.appendChild(style);
  inject(DestroyRef).onDestroy(() => style.remove());
  return style;
}

/**
 * One section of the colors of a preset in one color scheme. The preset is
 * rendered scoped to the class `scope`, see {@link renderScopedPreset}.
 */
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
  /** The class the preset is rendered on. */
  readonly scope = input.required<string>();
  readonly scheme = input.required<ColorsScheme>();
  readonly section = input.required<ColorsSection>();

  protected readonly scales = SCALES;
  protected readonly shades = SHADES;
  protected readonly tokens = TOKENS;
  protected readonly text = TEXT;
  protected readonly surfaces = SURFACES;
  protected readonly buttons = BUTTONS;
  protected readonly notifications = NOTIFICATIONS;
  protected readonly tags = TAGS;
}
