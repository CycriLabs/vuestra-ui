import { Service, computed, signal } from '@angular/core';

export interface SettingsState {
  rtl: boolean;
  language: string;
}

@Service()
export class SettingsFacade {
  private readonly _rtl = signal(false);
  private readonly _language = signal('en');

  public readonly rtl = this._rtl.asReadonly();
  public readonly language = this._language.asReadonly();

  public readonly state = computed<SettingsState>(() => ({
    rtl: this.rtl(),
    language: this.language(),
  }));

  reload(settings: Partial<SettingsState>) {
    if (settings.rtl !== undefined) {
      this._rtl.set(settings.rtl);
    }
    if (settings.language !== undefined) {
      this._language.set(settings.language);
    }
  }

  toggleRtl(rtl: boolean) {
    this._rtl.set(rtl);
  }

  selectLanguage(language: string) {
    this._language.set(language);
  }
}
