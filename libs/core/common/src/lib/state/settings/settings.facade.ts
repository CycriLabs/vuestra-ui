import { Injectable, computed, signal } from '@angular/core';

export interface SettingsState {
  theme: string;
  autoNightMode: boolean;
  nightTheme: string;
  rtl: boolean;
  language: string;
}

@Injectable({ providedIn: 'root' })
export class SettingsFacade {
  private readonly _theme = signal('');
  private readonly _autoNightMode = signal(false);
  private readonly _nightTheme = signal('');
  private readonly _rtl = signal(false);
  private readonly _language = signal('en');

  public readonly theme = this._theme.asReadonly();
  public readonly autoNightMode = this._autoNightMode.asReadonly();
  public readonly nightTheme = this._nightTheme.asReadonly();
  public readonly rtl = this._rtl.asReadonly();
  public readonly language = this._language.asReadonly();

  public readonly state = computed<SettingsState>(() => ({
    theme: this.theme(),
    autoNightMode: this.autoNightMode(),
    nightTheme: this.nightTheme(),
    rtl: this.rtl(),
    language: this.language(),
  }));

  reload(settings: Partial<SettingsState>) {
    if (settings.theme !== undefined) {
      this._theme.set(settings.theme);
    }
    if (settings.autoNightMode !== undefined) {
      this._autoNightMode.set(settings.autoNightMode);
    }
    if (settings.nightTheme !== undefined) {
      this._nightTheme.set(settings.nightTheme);
    }
    if (settings.rtl !== undefined) {
      this._rtl.set(settings.rtl);
    }
    if (settings.language !== undefined) {
      this._language.set(settings.language);
    }
  }

  selectTheme(theme: string) {
    this._theme.set(theme);
  }

  selectNightTheme(nightTheme: string) {
    this._nightTheme.set(nightTheme);
  }

  setAutoNightMode(autoNightMode: boolean) {
    this._autoNightMode.set(autoNightMode);
  }

  toggleRtl(rtl: boolean) {
    this._rtl.set(rtl);
  }

  selectLanguage(language: string) {
    this._language.set(language);
  }
}
