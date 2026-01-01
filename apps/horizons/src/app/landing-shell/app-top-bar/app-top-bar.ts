import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { ConfigService } from '@eam-js/core/common';

@Component({
  selector: 'app-top-bar',
  imports: [RouterLink, Button, Icon],
  template: `
    <div class="layout-top-bar">
      <a eamx-button routerLink="/" variant="link">Home</a>
      <a eamx-button routerLink="/documentation/components" variant="link">
        Components
      </a>

      <div class="grow"></div>

      <button
        aria-label="darkMode"
        eamx-button
        size="icon-s"
        variant="outline"
        (click)="toggleDarkMode()"
      >
        <eamx-icon size="s">{{ darkModeIcon() }}</eamx-icon>
      </button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppTopBar {
  private readonly configService = inject(ConfigService);

  protected readonly isDarkMode = this.configService.isDarkMode;
  protected readonly darkModeIcon = this.configService.darkModeIcon;

  protected toggleDarkMode() {
    this.configService.toggleDarkMode();
  }
}
