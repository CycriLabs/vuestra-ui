import { Service, computed, signal } from '@angular/core';

export interface SettingsState {
  theme: string;
  rtl: boolean;
  language: string;
}

@Service()
export class SettingsFacade {
  private readonly _theme = signal('');
  private readonly _rtl = signal(false);
  private readonly _language = signal('en');

  public readonly theme = this._theme.asReadonly();
  public readonly rtl = this._rtl.asReadonly();
  public readonly language = this._language.asReadonly();

  public readonly state = computed<SettingsState>(() => ({
    theme: this.theme(),
    rtl: this.rtl(),
    language: this.language(),
  }));

  reload(settings: Partial<SettingsState>) {
    if (settings.theme !== undefined) {
      this._theme.set(settings.theme);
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

  toggleRtl(rtl: boolean) {
    this._rtl.set(rtl);
  }

  selectLanguage(language: string) {
    this._language.set(language);
  }
}
