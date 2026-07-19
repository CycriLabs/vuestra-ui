import { Injectable, effect, inject } from '@angular/core';
import { TranslocoService } from '@eam-js/core/i18n';
import { CURRENT_DATE_FACTORY } from '@eam-js/core/time';
import { LocalStorageService } from '../../local-storage/local-storage.service';
import { ConfigService } from '../../theming';
import { StyleManager } from '../../theming/style-manager.service';
import { SettingsFacade, SettingsState } from './settings.facade';

const SETTINGS_KEY = 'settings';

@Injectable({ providedIn: 'root' })
export class SettingsInitializer {
  private readonly settingsFacade = inject(SettingsFacade);
  private readonly localStorageService = inject(LocalStorageService);
  private readonly configService = inject(ConfigService);
  private readonly styleManager = inject(StyleManager);
  private readonly transloco = inject(TranslocoService);
  private readonly currentDateFactory = inject(CURRENT_DATE_FACTORY);

  constructor() {
    effect(() =>
      this.localStorageService.setSavedState<SettingsState>(
        this.settingsFacade.state(),
        SETTINGS_KEY
      )
    );

    effect(() => {
      const nightTheme = this.settingsFacade.nightTheme();
      const theme = this.settingsFacade.theme();
      const isNightHour =
        this.settingsFacade.autoNightMode() && this.isNightHour();

      this.configService.setTheme(isNightHour ? nightTheme : theme);
    });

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

  private isNightHour(): boolean {
    const hour = this.currentDateFactory().getHours();
    return hour >= 21 || hour <= 7;
  }
}
