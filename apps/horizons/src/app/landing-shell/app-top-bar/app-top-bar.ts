import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import {
  COMMAND_CLIENT,
  CommandBar,
  CommandBarButton,
  CommandBarService,
} from '@vuestra/components/command-bar';
import { Icon } from '@vuestra/components/icon';
import { PopoverModule } from '@vuestra/components/popover';
import { RadioGroupImports } from '@vuestra/components/radio-group';
import { AppearanceService } from '@vuestra/styles';
import { DocsCommandClient } from './docs-command-client';

@Component({
  selector: 'app-top-bar',
  imports: [
    RouterLink,
    Button,
    CommandBar,
    CommandBarButton,
    Icon,
    PopoverModule,
    RadioGroupImports,
  ],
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

      <vx-command-bar>
        <ng-template #quickLinks>
          <nav aria-label="Popular pages" class="flex flex-col gap-1 p-1">
            <div class="text-muted-foreground px-1 text-xs">Popular</div>
            @for (link of popularPages; track link.url) {
              <a
                class="text-foreground justify-start"
                variant="none"
                vx-button
                [routerLink]="link.url"
              >
                <vx-icon aria-hidden="true">{{ link.icon }}</vx-icon>
                {{ link.title }}
              </a>
            }
          </nav>
        </ng-template>
      </vx-command-bar>
      <vx-command-bar-button class="mr-2 max-md:hidden" />
      <button
        aria-label="Search"
        class="mr-2 md:hidden"
        size="icon-s"
        variant="outline"
        vx-button
        (click)="commandBar.open()"
      >
        <vx-icon size="s">search</vx-icon>
      </button>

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
  providers: [{ provide: COMMAND_CLIENT, useClass: DocsCommandClient }],
})
export class AppTopBar {
  private readonly appearance = inject(AppearanceService);

  protected readonly commandBar = inject(CommandBarService);
  protected readonly popularPages = [
    {
      title: 'Getting Started',
      url: '/documentation/getting-started',
      icon: 'menu_book',
    },
    {
      title: 'Components Overview',
      url: '/documentation/components',
      icon: 'widgets',
    },
    { title: 'Theming', url: '/documentation/theming', icon: 'palette' },
    { title: 'Theme Generator', url: '/theme-generator', icon: 'web' },
    { title: 'Blocks', url: '/blocks', icon: 'web' },
  ];

  protected readonly isDarkMode = this.appearance.isDarkMode;
  protected readonly darkModeIcon = this.appearance.darkModeIcon;
  protected readonly themes = this.appearance.themes;
  protected readonly selectedTheme = this.appearance.theme;

  protected toggleDarkMode() {
    this.appearance.toggleDarkMode();
  }

  protected selectTheme(themeName: string | null | undefined) {
    this.appearance.setTheme(themeName);
  }
}
