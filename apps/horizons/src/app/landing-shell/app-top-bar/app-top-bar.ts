import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@eam-js/components/icon';
import { ConfigService } from '@eam-js/core/common';

@Component({
  selector: 'app-top-bar',
  imports: [RouterLink, Icon],
  template: `
    <a routerLink="/">Home</a>

    <div class="grow"></div>

    <button [aria-label]="'darkMode'" (click)="toggleDarkMode()">
      <eamx-icon>{{ darkModeIcon() }}</eamx-icon>
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex h-12 items-center px-4 backdrop-blur-sm sticky top-0 z-50',
  },
})
export class AppTopBar {
  private readonly configService = inject(ConfigService);

  protected readonly isDarkMode = this.configService.isDarkMode;
  protected readonly darkModeIcon = this.configService.darkModeIcon;

  protected toggleDarkMode() {
    this.configService.toggleDarkMode();
  }
}
