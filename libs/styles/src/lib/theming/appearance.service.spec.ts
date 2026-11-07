import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  APPEARANCE_STORAGE_KEY,
  AppearanceService,
  AppearanceState,
  CLASS_DARK_MODE,
} from './appearance.service';
import { BUILT_IN_THEMES } from './presets/themes';
import { provideTheme } from './provide-theme';
import { THEME_STYLE_ID, ThemeService } from './theme.service';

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

describe('AppearanceService', () => {
  let service: AppearanceService;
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

    service = TestBed.inject(AppearanceService);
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
    const initialState: AppearanceState = { theme: 'rose-red' };

    expect(service.state()).toEqual(initialState);
    expect(service.colorScheme()).toBe('auto');
  });

  it('should toggle dark mode and save to localStorage', async () => {
    expect(service.isDarkMode()).toBe(false);

    TestBed.tick();
    service.toggleDarkMode();
    TestBed.tick();

    expect(service.colorScheme()).toBe('dark');
    expect(service.isDarkMode()).toBe(true);
    expect(
      JSON.parse(mockLocalStorage.getItem(APPEARANCE_STORAGE_KEY))
    ).toEqual({
      colorScheme: 'dark',
      theme: 'rose-red',
    });
  });

  it('should add dark mode class to documentElement when dark mode is enabled', async () => {
    TestBed.tick();
    service.setColorScheme('dark');
    TestBed.tick();

    expect(document.documentElement.classList.contains(CLASS_DARK_MODE)).toBe(
      true
    );
  });

  it('should remove dark mode class from documentElement when dark mode is disabled', async () => {
    TestBed.tick();
    service.setColorScheme('dark');
    TestBed.tick();
    service.setColorScheme('light');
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

  describe('radius and density', () => {
    const rootStyle = () =>
      document.getElementById(THEME_STYLE_ID)?.textContent ?? '';

    it('should report the presets matching the theme while none is chosen', () => {
      expect(service.radius()).toBe('md');
      expect(service.density()).toBe('default');
    });

    it('should apply, persist and keep them across theme changes', () => {
      TestBed.tick();
      service.setRadius('full');
      service.setDensity('compact');
      service.setTheme('azure-blue');
      TestBed.tick();

      expect(service.radius()).toBe('full');
      expect(service.density()).toBe('compact');
      expect(TestBed.inject(ThemeService).theme()).toBe('azure-blue');
      expect(rootStyle()).toContain('--radius: 9999px;');
      expect(rootStyle()).toContain('--spacing: 0.2rem;');
      expect(
        JSON.parse(mockLocalStorage.getItem(APPEARANCE_STORAGE_KEY))
      ).toMatchObject({
        theme: 'azure-blue',
        radius: 'full',
        density: 'compact',
      });
    });

    it('should apply them again on restore', () => {
      TestBed.tick();
      service.setTheme('rose-red');
      service.setRadius('none');
      TestBed.tick();
      TestBed.inject(ThemeService).use('cyan-orange');

      service.restore();

      expect(TestBed.inject(ThemeService).theme()).toBe('rose-red');
      expect(rootStyle()).toContain('--radius: 0;');
    });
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
    service.state.set({ colorScheme: 'dark', theme: 'azure-blue' });
    expect(service.theme()).toBe('azure-blue');
    expect(service.isDarkMode()).toBe(true);
    expect(service.darkModeIcon()).toBe('light_mode');

    service.state.set({ colorScheme: 'light', theme: 'azure-blue' });
    expect(service.theme()).toBe('azure-blue');
    expect(service.isDarkMode()).toBe(false);
    expect(service.darkModeIcon()).toBe('dark_mode');
  });

  describe('automatic color scheme', () => {
    let prefersDark: boolean;
    let listeners: ((event: Partial<MediaQueryListEvent>) => void)[];

    const createService = (storedState?: object) => {
      mockLocalStorage.clear();
      if (storedState) {
        mockLocalStorage.setItem(
          APPEARANCE_STORAGE_KEY,
          JSON.stringify(storedState)
        );
      }
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          { provide: PLATFORM_ID, useValue: 'browser' },
          provideTheme({ themes: BUILT_IN_THEMES, defaultTheme: 'rose-red' }),
        ],
      });
      return TestBed.inject(AppearanceService);
    };

    beforeEach(() => {
      prefersDark = true;
      listeners = [];
      Object.defineProperty(window, 'matchMedia', {
        value: (query: string) => ({
          matches: prefersDark,
          media: query,
          addEventListener: (
            _: string,
            listener: (event: Partial<MediaQueryListEvent>) => void
          ) => listeners.push(listener),
          removeEventListener: vi.fn(),
        }),
        writable: true,
        configurable: true,
      });
    });

    afterEach(() => {
      delete (window as Partial<Window>).matchMedia;
      mockLocalStorage.clear();
    });

    it('should follow the preferred color scheme', () => {
      service = createService();

      expect(service.colorScheme()).toBe('auto');
      expect(service.isDarkMode()).toBe(true);

      listeners.forEach(listener => listener({ matches: false }));

      expect(service.isDarkMode()).toBe(false);
    });

    it('should keep an explicit color scheme', () => {
      service = createService({ colorScheme: 'light' });

      expect(service.isDarkMode()).toBe(false);
    });

    it('should toggle to the opposite of the preferred color scheme', () => {
      service = createService();

      service.toggleDarkMode();

      expect(service.colorScheme()).toBe('light');
    });
  });
});
