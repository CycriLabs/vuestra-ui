import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AzureBlue, BUILT_IN_THEMES, RoseRed } from './presets/themes';
import { provideTheme } from './provide-theme';
import { THEME_STYLE_ID, ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;
  let document: Document;

  const themeCss = () => document.getElementById(THEME_STYLE_ID)?.textContent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideTheme({ themes: BUILT_IN_THEMES, defaultTheme: 'rose-red' }),
      ],
    });
    document = TestBed.inject(DOCUMENT);
    service = TestBed.inject(ThemeService);
  });

  afterEach(() => document.getElementById(THEME_STYLE_ID)?.remove());

  it('applies the default theme', () => {
    expect(service.theme()).toBe('rose-red');
    expect(themeCss()).toContain(
      `--primary: ${RoseRed.semantic.colorScheme.light.primary};`
    );
  });

  it('switches to a registered theme', () => {
    service.use('azure-blue');

    expect(service.theme()).toBe('azure-blue');
    expect(service.preset()).toBe(AzureBlue);
    expect(themeCss()).toContain(
      `--primary: ${AzureBlue.semantic.colorScheme.light.primary};`
    );
    expect(document.querySelectorAll(`#${THEME_STYLE_ID}`)).toHaveLength(1);
  });

  it('rejects unknown themes', () => {
    expect(() => service.use('unknown')).toThrow('Unknown theme unknown');
  });

  it('applies a preset directly', () => {
    service.use(AzureBlue);

    expect(service.theme()).toBeUndefined();
    expect(themeCss()).toContain(
      `--primary: ${AzureBlue.semantic.colorScheme.light.primary};`
    );
  });

  it('merges partial updates into the active preset', () => {
    service.use('azure-blue');
    service.update({ semantic: { radius: '0' } });

    expect(themeCss()).toContain('--radius: 0;');
    expect(themeCss()).toContain(
      `--primary: ${AzureBlue.semantic.colorScheme.light.primary};`
    );
  });
});
