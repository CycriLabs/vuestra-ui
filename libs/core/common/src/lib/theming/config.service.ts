import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  computed,
  DestroyRef,
  effect,
  inject,
  PLATFORM_ID,
  Service,
  signal,
  untracked,
} from '@angular/core';
import { ThemeService } from '@eam-js/styles';

export const CLASS_DARK_MODE = 'dark';
export const STORAGE_KEY = 'appConfigState';
const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';

/** `auto` follows the color scheme preferred by the operating system. */
export type ColorScheme = 'light' | 'dark' | 'auto';

export interface AppState {
  colorScheme?: ColorScheme;
  theme?: string;
}

@Service()
export class ConfigService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly themeService = inject(ThemeService);

  readonly themes = this.themeService.themes;
  readonly appState = signal<AppState>({});
  readonly colorScheme = computed(() => this.appState().colorScheme ?? 'auto');
  private readonly prefersDark = this.watchPrefersDark();
  readonly isDarkMode = computed(() => {
    const colorScheme = this.colorScheme();
    return (
      colorScheme === 'dark' || (colorScheme === 'auto' && this.prefersDark())
    );
  });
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
      const darkMode = this.isDarkMode();
      untracked(() => this.handleDarkModeTransition(darkMode, !initial));
      initial = false;
    });
  }

  /** Switches to the opposite of the current color scheme explicitly. */
  toggleDarkMode() {
    this.setColorScheme(this.isDarkMode() ? 'light' : 'dark');
  }

  setColorScheme(colorScheme: ColorScheme) {
    this.appState.update(state => ({ ...state, colorScheme }));
  }

  setTheme(themeName: string | null | undefined) {
    const theme = this.themes.find(
      currentTheme => currentTheme.name === themeName
    );
    if (!theme) {
      return;
    }

    this.appState.update(state => ({
      ...state,
      theme: theme.name,
    }));
  }

  private handleThemeTransition(themeName: string | undefined): void {
    const theme = this.themes.find(({ name }) => name === themeName);
    if (theme) {
      this.themeService.use(theme.name);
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

  private watchPrefersDark() {
    const prefersDark = signal(false);
    if (
      !isPlatformBrowser(this.platformId) ||
      typeof window.matchMedia !== 'function'
    ) {
      return prefersDark.asReadonly();
    }

    const query = window.matchMedia(DARK_SCHEME_QUERY);
    const onChange = (event: MediaQueryListEvent) =>
      prefersDark.set(event.matches);
    prefersDark.set(query.matches);
    query.addEventListener('change', onChange);
    inject(DestroyRef).onDestroy(() =>
      query.removeEventListener('change', onChange)
    );
    return prefersDark.asReadonly();
  }

  private loadAppState(): AppState {
    if (isPlatformBrowser(this.platformId)) {
      const storedState = window.localStorage.getItem(STORAGE_KEY);
      if (storedState) {
        return JSON.parse(storedState);
      }
    }
    return { theme: this.themeService.theme() };
  }

  private saveAppState(state: AppState): void {
    if (isPlatformBrowser(this.platformId)) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }
}
