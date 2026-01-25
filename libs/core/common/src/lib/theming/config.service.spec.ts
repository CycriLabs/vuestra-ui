import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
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
      providers: [{ provide: PLATFORM_ID, useValue: 'browser' }],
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

  it('should use view transitions if available', async () => {
    const startViewTransition = vi.fn(callback => callback());
    Object.defineProperty(document, 'startViewTransition', {
      value: startViewTransition,
      writable: true,
    });

    TestBed.tick();
    service.toggleDarkMode();
    TestBed.tick();

    expect(startViewTransition).toHaveBeenCalled();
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
