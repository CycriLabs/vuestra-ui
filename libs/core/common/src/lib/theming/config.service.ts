import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  computed,
  effect,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';

export const CLASS_DARK_MODE = 'dark';
export const STORAGE_KEY = 'appConfigState';

export interface AppState {
  darkMode?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  readonly appState = signal<AppState>({});
  readonly theme = computed(() =>
    this.appState().darkMode ? 'dark' : 'light'
  );
  readonly isDarkMode = computed(() => this.appState().darkMode);
  readonly darkModeIcon = computed(() =>
    this.isDarkMode() ? 'light_mode' : 'dark_mode'
  );

  private initialized = false;

  constructor() {
    this.appState.set({ ...this.loadAppState() });

    effect(() => {
      const state = this.appState();
      if (!this.initialized || !state) {
        this.initialized = true;
        return;
      }

      this.saveAppState(state);
      this.handleDarkModeTransition(state);
    });
  }

  setDarkMode(isDarkMode: boolean) {
    this.appState.update(state => ({
      ...state,
      darkMode: isDarkMode,
    }));
  }

  toggleDarkMode() {
    this.appState.update(state => ({
      ...state,
      darkMode: !state.darkMode,
    }));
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
    };
  }

  private saveAppState(state: AppState): void {
    if (isPlatformBrowser(this.platformId)) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }
}
