import { DOCUMENT, inject, Service, signal } from '@angular/core';
import { definePreset } from './define-preset';
import { renderPreset } from './render-preset';
import { THEME_CONFIG, ThemeDefinition } from './theme.config';
import { PresetOverride, ThemePreset } from './tokens';

export const THEME_STYLE_ID = 'vx-theme';

/**
 * Applies the active preset as a `<style>` element in the document head.
 * Applying is synchronous, so a theme set before the first render is painted
 * right away.
 */
@Service()
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly config = inject(THEME_CONFIG);

  readonly themes = this.config.themes;

  private readonly activeTheme = signal<string | undefined>(undefined);
  private readonly activePreset = signal<ThemePreset>(
    this.findTheme(this.config.defaultTheme).preset
  );

  /** Name of the active theme; undefined for a preset set directly. */
  readonly theme = this.activeTheme.asReadonly();
  readonly preset = this.activePreset.asReadonly();

  constructor() {
    this.use(this.config.defaultTheme);
  }

  /**
   * Applies a registered theme by name, or a preset directly. Overrides, e.g.
   * a radius or density preset, are merged into it and keep the theme name.
   */
  use(theme: string | ThemePreset, ...overrides: PresetOverride[]): void {
    const preset =
      typeof theme === 'string' ? this.findTheme(theme).preset : theme;
    this.activeTheme.set(typeof theme === 'string' ? theme : undefined);
    this.apply(overrides.length ? definePreset(preset, ...overrides) : preset);
  }

  /** Merges a partial preset into the active preset and applies it. */
  update(override: PresetOverride): void {
    this.apply(definePreset(this.activePreset(), override));
  }

  private apply(preset: ThemePreset): void {
    const css = renderPreset(preset, {
      darkModeSelector: this.config.darkModeSelector ?? '.dark',
    });
    this.activePreset.set(preset);
    this.styleElement().textContent = css;
  }

  private styleElement(): HTMLStyleElement {
    // reuses the element of a server-rendered page
    const existing = this.document.getElementById(THEME_STYLE_ID);
    if (existing) {
      return existing as HTMLStyleElement;
    }
    const style = this.document.createElement('style');
    style.id = THEME_STYLE_ID;
    this.document.head.appendChild(style);
    return style;
  }

  private findTheme(name: string): ThemeDefinition {
    const theme = this.themes.find(definition => definition.name === name);
    if (!theme) {
      throw new Error(`Unknown theme ${name}`);
    }
    return theme;
  }
}
