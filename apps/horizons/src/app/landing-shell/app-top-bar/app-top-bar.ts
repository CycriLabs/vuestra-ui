import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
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
      <a eamx-button routerLink="/" variant="link">Home</a>
      <a eamx-button routerLink="/documentation/components" variant="link">
        Components
      </a>
      <a eamx-button routerLink="/documentation/charts" variant="link">
        Charts
      </a>

      <div class="grow"></div>

      <button
        aria-label="darkMode"
        class="mr-2"
        eamx-button
        size="icon-s"
        variant="outline"
        (click)="toggleDarkMode()"
      >
        <eamx-icon size="s">{{ darkModeIcon() }}</eamx-icon>
      </button>

      <button
        aria-label="theme"
        eamx-button
        size="icon-s"
        variant="outline"
        [eamxPopoverTriggerFor]="themePopover"
      >
        <eamx-icon size="s">palette</eamx-icon>
      </button>
    </div>

    <ng-template #themePopover>
      <eamx-radio-group
        [value]="selectedTheme()"
        (valueChange)="selectTheme($event)"
      >
        @for (theme of themes; track theme.name) {
          <eamx-radio-button [value]="theme.name">
            {{ theme.displayName }}
          </eamx-radio-button>
        }
      </eamx-radio-group>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
