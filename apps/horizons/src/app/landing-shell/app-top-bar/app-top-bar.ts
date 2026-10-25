import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { PopoverModule } from '@eam-js/components/popover';
import { RadioGroupImports } from '@eam-js/components/radio-group';
import { ConfigService } from '@eam-js/core/common';

@Component({
  selector: 'app-top-bar',
  imports: [RouterLink, Button, Icon, PopoverModule, RadioGroupImports],
  template: `
    <div class="layout-top-bar">
      <a routerLink="/" variant="link" vx-button>Home</a>
      <a routerLink="/blocks" variant="link" vx-button>Blocks</a>
      <a routerLink="/documentation/components" variant="link" vx-button>
        Components
      </a>
      <a routerLink="/documentation/charts" variant="link" vx-button>
        Charts
      </a>
      <a routerLink="/theme-generator" variant="link" vx-button>
        Theme Generator
      </a>

      <div class="grow"></div>

      <button
        aria-label="darkMode"
        class="mr-2"
        size="icon-s"
        variant="outline"
        vx-button
        (click)="toggleDarkMode()"
      >
        <vx-icon size="s">{{ darkModeIcon() }}</vx-icon>
      </button>

      <button
        aria-label="theme"
        size="icon-s"
        variant="outline"
        vx-button
        [vxPopoverTriggerFor]="themePopover"
      >
        <vx-icon size="s">palette</vx-icon>
      </button>
    </div>

    <ng-template #themePopover>
      <vx-radio-group
        [value]="selectedTheme()"
        (valueChange)="selectTheme($event)"
      >
        @for (theme of themes; track theme.name) {
          <vx-radio-button [value]="theme.name">
            {{ theme.displayName }}
          </vx-radio-button>
        }
      </vx-radio-group>
    </ng-template>
  `,
})
export class AppTopBar {
  private readonly configService = inject(ConfigService);

  protected readonly isDarkMode = this.configService.isDarkMode;
  protected readonly darkModeIcon = this.configService.darkModeIcon;
  protected readonly themes = this.configService.themes;
  protected readonly selectedTheme = this.configService.theme;

  protected toggleDarkMode() {
    this.configService.toggleDarkMode();
  }

  protected selectTheme(themeName: string | null | undefined) {
    this.configService.setTheme(themeName);
  }
}
