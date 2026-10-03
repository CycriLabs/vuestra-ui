import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  computed,
  effect,
  inject,
  PLATFORM_ID,
  Service,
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

@Service()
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
      untracked(() => this.saveAppState(state));
    });

    effect(() => {
      const theme = this.theme();
      untracked(() => this.handleThemeTransition(theme));
    });

    let initial = true;
    effect(() => {
      const darkMode = !!this.isDarkMode();
      untracked(() => this.handleDarkModeTransition(darkMode, !initial));
      initial = false;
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

  private handleThemeTransition(themeName: string | undefined): void {
    if (isPlatformBrowser(this.platformId)) {
      const theme = THEMES.find(t => t.name === themeName);
      if (theme) {
        if (theme.isDefault) {
          this.styleManager.removeStyle('theme');
        } else {
          this.styleManager.setStyle('theme', `${theme.name}.css`);
        }
      }
    }
  }

  private handleDarkModeTransition(darkMode: boolean, animate: boolean): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (animate && 'startViewTransition' in this.document) {
      const transition = this.document.startViewTransition(() =>
        this.toggleDarkModeClass(darkMode)
      );
      // A newer transition (e.g. rapid toggling) skips this one and rejects `ready`
      transition.ready.catch(() => undefined);
    } else {
      this.toggleDarkModeClass(darkMode);
    }
  }

  private toggleDarkModeClass(darkMode: boolean): void {
    this.document.documentElement.classList.toggle(CLASS_DARK_MODE, darkMode);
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
