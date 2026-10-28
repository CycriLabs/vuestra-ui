import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BUILT_IN_THEMES, provideTheme, ThemeService } from '@eam-js/styles';
import {
  AppState,
  CLASS_DARK_MODE,
  ConfigService,
  STORAGE_KEY,
} from './config.service';

const originalLocalStorage = window.localStorage;

const mockLocalStorage = (() => {
  let store = {} as Storage;

  return {
    getItem(key: string) {
      return store[key];
    },

    setItem(key: string, value: string) {
      store[key] = value;
    },

    removeItem(key: string) {
      delete store[key];
    },

    clear() {
      store = {} as Storage;
    },
  };
})();

describe('ConfigService', () => {
  let service: ConfigService;
  let document: Document;

  beforeEach(() => {
    Object.defineProperty(window, 'localStorage', {
      value: mockLocalStorage,
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'browser' },
        provideTheme({ themes: BUILT_IN_THEMES, defaultTheme: 'rose-red' }),
      ],
    });

    service = TestBed.inject(ConfigService);
    document = TestBed.inject(DOCUMENT);
  });

  afterEach(() => {
    Object.defineProperty(window, 'localStorage', {
      value: originalLocalStorage,
    });
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should load initial state from localStorage if available', () => {
    const initialState: AppState = { darkMode: false, theme: 'rose-red' };

    expect(service.appState()).toEqual(initialState);
  });

  it('should toggle dark mode and save to localStorage', async () => {
    expect(service.appState().darkMode).toBe(false);

    TestBed.tick();
    service.toggleDarkMode();
    TestBed.tick();

    window.localStorage.setItem('another', 'test');
    expect(service.appState().darkMode).toBe(true);

    expect(JSON.parse(mockLocalStorage.getItem(STORAGE_KEY))).toEqual({
      darkMode: true,
      theme: 'rose-red',
    });
  });

  it('should add dark mode class to documentElement when dark mode is enabled', async () => {
    TestBed.tick();
    service.appState.set({ darkMode: true });
    TestBed.tick();

    expect(document.documentElement.classList.contains(CLASS_DARK_MODE)).toBe(
      true
    );
  });

  it('should remove dark mode class from documentElement when dark mode is disabled', async () => {
    TestBed.tick();
    service.appState.set({ darkMode: true });
    TestBed.tick();
    service.appState.set({ darkMode: false });
    TestBed.tick();

    expect(document.documentElement.classList.contains(CLASS_DARK_MODE)).toBe(
      false
    );
  });

  it('should apply the selected theme', () => {
    TestBed.tick();
    service.setTheme('azure-blue');
    TestBed.tick();

    expect(TestBed.inject(ThemeService).theme()).toBe('azure-blue');
  });

  it('should ignore unknown themes', () => {
    const theme = service.theme();

    service.setTheme('unknown');

    expect(service.theme()).toBe(theme);
  });

  describe('view transitions', () => {
    let startViewTransition: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      startViewTransition = vi.fn(callback => {
        callback();
        return { ready: Promise.resolve() };
      });
      Object.defineProperty(document, 'startViewTransition', {
        value: startViewTransition,
        writable: true,
        configurable: true,
      });
    });

    afterEach(() => {
      delete (document as Partial<Document>).startViewTransition;
    });

    it('should use view transitions if available', () => {
      TestBed.tick();
      service.toggleDarkMode();
      TestBed.tick();

      expect(startViewTransition).toHaveBeenCalledTimes(1);
    });

    it('should not start a view transition on initial application', () => {
      TestBed.tick();

      expect(startViewTransition).not.toHaveBeenCalled();
    });

    it('should not start a view transition when only the theme changes', () => {
      TestBed.tick();
      service.setTheme('azure-blue');
      TestBed.tick();

      expect(startViewTransition).not.toHaveBeenCalled();
    });
  });

  it('should update computed signals correctly', () => {
    service.appState.set({ darkMode: true, theme: 'azure-blue' });
    expect(service.theme()).toBe('azure-blue');
    expect(service.isDarkMode()).toBe(true);
    expect(service.darkModeIcon()).toBe('light_mode');

    service.appState.set({ darkMode: false, theme: 'azure-blue' });
    expect(service.theme()).toBe('azure-blue');
    expect(service.isDarkMode()).toBe(false);
    expect(service.darkModeIcon()).toBe('dark_mode');
  });
});
