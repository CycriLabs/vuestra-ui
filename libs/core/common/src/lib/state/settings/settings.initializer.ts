import { Service, effect, inject } from '@angular/core';
import { TranslocoService } from '@vuestra/core/i18n';
import { LocalStorageService } from '../../local-storage/local-storage.service';
import { SettingsFacade, SettingsState } from './settings.facade';
import { StyleManager } from './style-manager.service';

const SETTINGS_KEY = 'settings';

@Service()
export class SettingsInitializer {
  private readonly settingsFacade = inject(SettingsFacade);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly styleManager = inject(StyleManager);
  private readonly transloco = inject(TranslocoService);

  constructor() {
    effect(() =>
      this.localStorageService.setSavedState<SettingsState>(
        this.settingsFacade.state(),
        SETTINGS_KEY
      )
    );

    effect(() => this.styleManager.toggleRtl(this.settingsFacade.rtl()));

    effect(() => this.transloco.setActiveLang(this.settingsFacade.language()));
  }

  init(): void {
    const settings =
      this.localStorageService.getSavedState<SettingsState>(SETTINGS_KEY);

    if (settings) {
      this.settingsFacade.reload(settings);
    } else {
      this.settingsFacade.selectLanguage(this.transloco.getDefaultLang());
    }
  }
}
