import { inject, Injectable } from '@angular/core';
import { StyleManager } from './style-manager.service';
import { THEMES } from './themes';

@Injectable({ providedIn: 'root' })
export class ThemeManagerService {
  private readonly styleManager = inject(StyleManager);

  setTheme(themeName: string) {
    const theme = THEMES.find(currentTheme => currentTheme.name === themeName);
    if (!theme) {
      return;
    }

    if (theme.isDefault) {
      this.styleManager.removeStyle('theme');
      // TODO: not the optimal place to set this
      document.body.dataset['agThemeMode'] = 'light';
    } else {
      this.styleManager.setStyle('theme', `${theme.name}.css`);
      // TODO: not the optimal place to set this
      document.body.dataset['agThemeMode'] = theme.isDark ? 'dark' : 'light';
    }
  }
}
