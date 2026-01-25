import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  computed,
  effect,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
  untracked,
} from '@angular/core';
import { StyleManager } from './style-manager.service';
import { THEMES } from './themes';

export const CLASS_DARK_MODE = 'dark';
export const STORAGE_KEY = 'appConfigState';

export interface AppState {
  darkMode?: boolean;
  theme?: string;
}

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly styleManager = inject(StyleManager);

  readonly themes = THEMES;
  readonly appState = signal<AppState>({});
  readonly isDarkMode = computed(() => this.appState().darkMode);
  readonly darkModeIcon = computed(() =>
    this.isDarkMode() ? 'light_mode' : 'dark_mode'
  );
  readonly theme = computed(() => this.appState().theme);

  constructor() {
    this.appState.set({ ...this.loadAppState() });

    effect(() => {
      const state = this.appState();

      untracked(() => {
        this.saveAppState(state);
        this.handleThemeTransition(state);
        this.handleDarkModeTransition(state);
      });
    });
  }

  toggleDarkMode() {
    this.appState.update(state => ({
      ...state,
      darkMode: !state.darkMode,
    }));
  }

  setTheme(themeName: string | null | undefined) {
    const theme = THEMES.find(currentTheme => currentTheme.name === themeName);
    if (!theme) {
      return;
    }

    this.appState.update(state => ({
      ...state,
      theme: theme.name,
    }));
  }

  private handleThemeTransition(state: AppState): void {
    if (isPlatformBrowser(this.platformId)) {
      const theme = THEMES.find(t => t.name === state.theme);
      if (theme) {
        if (theme.isDefault) {
          this.styleManager.removeStyle('theme');
        } else {
          this.styleManager.setStyle('theme', `${theme.name}.css`);
        }
      }
    }
  }

  private handleDarkModeTransition(state: AppState): void {
    if (isPlatformBrowser(this.platformId)) {
      if ((document as any).startViewTransition) {
        this.startViewTransition(state);
      } else {
        this.toggleDarkModeClass(state);
      }
    }
  }

  private startViewTransition(state: AppState): void {
    document.startViewTransition(() => {
      this.toggleDarkModeClass(state);
    });
  }

  private toggleDarkModeClass(state: AppState): void {
    if (state.darkMode) {
      this.document.documentElement.classList.add(CLASS_DARK_MODE);
    } else {
      this.document.documentElement.classList.remove(CLASS_DARK_MODE);
    }
    document.body.dataset['agThemeMode'] = state.darkMode ? 'dark' : 'light';
  }

  private loadAppState(): AppState {
    if (isPlatformBrowser(this.platformId)) {
      const storedState = window.localStorage.getItem(STORAGE_KEY);
      if (storedState) {
        return JSON.parse(storedState);
      }
    }
    return {
      darkMode: false,
      theme: this.themes.find(theme => theme.isDefault)?.name,
    };
  }

  private saveAppState(state: AppState): void {
    if (isPlatformBrowser(this.platformId)) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }
}
