import {
  Component,
  computed,
  inject,
  InjectionToken,
  OnInit,
  signal,
} from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { RouterModule } from '@angular/router';
import { Button } from '@eam-js/components/button';
import {
  COMMAND_CLIENT,
  CommandBar,
  CommandBarButton,
  Search,
} from '@eam-js/components/command-bar';
import { Icon } from '@eam-js/components/icon';
import { NavMenu, provideNavigation } from '@eam-js/components/navigation';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { SkipLink, SkipLinks } from '@eam-js/components/skip-links';
import { AuthService } from '@eam-js/core/auth';
import { WINDOW } from '@eam-js/core/common';
import { LoggedInUserMenu } from '@eam-js/users/shared';
import { AppCommandBarLinks } from './app-command-bar-links';
import { CustomCommandClient } from './command-client';
import { CustomNavigationClient } from './navigation-client';

export const IS_SIDENAV_OPEN = new InjectionToken('[@eam-js] Sidenav Open', {
  providedIn: 'root',
  factory: () => signal(true),
});

const sideBySideWidth = 992;

@Component({
  selector: 'app-shell',
  imports: [
    RouterModule,
    MatSidenavModule,
    Button,
    CommandBar,
    CommandBarButton,
    Icon,
    LoggedInUserMenu,
    NavMenu,
    SkeletonComponent,
    SkipLinks,
    AppCommandBarLinks,
  ],
  template: `
    <vx-skip-links [links]="skipLinks()" />

    <header class="app-toolbar gap-2" id="app-header" tabindex="-1">
      @if (isAuthenticated()) {
        <button class="h-full w-12 cursor-pointer" (click)="onToggleSidenav()">
          <vx-icon size="s">menu</vx-icon>
        </button>
      }

      @if (isSideBySide()) {
        <a routerLink="/" variant="none" vx-button>
          Enterprise Administration & Management
        </a>
      }

      <div class="grow"></div>

      @defer (on immediate) {
        <vx-command-bar>
          <ng-template #quickLinks>
            <app-command-bar-links />
          </ng-template>
        </vx-command-bar>
        <vx-command-bar-button />
      } @placeholder (minimum 1s) {
        <vx-skeleton width="250px" />
      }

      <a routerLink="blog" variant="none" vx-button>Blog</a>

      @defer (on immediate) {
        <logged-in-user-menu />
      } @placeholder (minimum 1s) {
        <vx-skeleton size="28px" type="circle" />
      }
    </header>

    <mat-sidenav-container
      class="app-sidenav-container grow"
      (backdropClick)="onToggleSidenav()"
    >
      <mat-sidenav
        class="app-sidenav"
        [mode]="mode()"
        [opened]="isAuthenticated() && isSidenavOpen()"
      >
        <nav aria-label="Primary" id="app-navigation" tabindex="-1">
          <vx-nav-menu class="overflow-hidden" />
        </nav>
      </mat-sidenav>

      <mat-sidenav-content>
        <main class="block h-full" id="main-content" tabindex="-1">
          <router-outlet class="root-router-outlet" />
        </main>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [
    `
      .app-toolbar {
        display: flex;
        align-items: center;
        height: 64px;
        color: var(--vx-primary);
        background: var(--vx-secondary);
        box-shadow: 0 2px 5px 0 rgba(0, 0, 0, 0.3);
        position: fixed;
        top: 0;
        right: 0;
        left: 0;
        padding: 0 16px 0 0;
        z-index: 10;
      }

      /* landmarks only receive focus programmatically via the skip links */
      [tabindex='-1']:focus {
        outline: none;
      }

      .app-sidenav-container mat-sidenav {
        --mat-sidenav-container-shape: 0px;
        width: 260px;
      }

      .mat-sidenav.app-sidenav {
        box-shadow:
          0 2px 2px 0 rgba(0, 0, 0, 0.14),
          0 3px 1px -2px rgba(0, 0, 0, 0.2),
          0 1px 5px 0 rgba(0, 0, 0, 0.12);
      }

      .app-sidenav-container .mat-sidenav-content {
        /* Prevent horizontal scrollbar when side-panel is opened */
        overflow-x: hidden;
      }
    `,
  ],
  providers: [
    provideNavigation({ client: CustomNavigationClient }),
    Search,
    {
      provide: COMMAND_CLIENT,
      useFactory: () => new CustomCommandClient(),
    },
  ],
  host: {
    '(window:resize)': 'onResize($event)',
  },
})
export class AppShell implements OnInit {
  private readonly window = inject(WINDOW);

  protected readonly isAuthenticated = inject(AuthService).isAuthenticated;
  protected readonly isSidenavOpen = inject(IS_SIDENAV_OPEN);
  protected readonly isSideBySide = signal(true);
  protected readonly mode = computed(() =>
    this.isSideBySide() ? 'side' : 'over'
  );
  protected readonly skipLinks = computed<SkipLink[]>(() => [
    { target: 'main-content', label: 'Skip to main content' },
    ...(this.isAuthenticated() && this.isSidenavOpen()
      ? [{ target: 'app-navigation', label: 'Skip to navigation' }]
      : []),
    { target: 'app-header', label: 'Skip to header' },
  ]);

  ngOnInit() {
    this.resize(this.window.innerWidth);
  }

  onResize($event: Event) {
    const innerWidth =
      $event.target && 'innerWidth' in $event.target
        ? ($event.target as Window).innerWidth
        : 500;
    this.resize(innerWidth);
  }

  private resize(innerWidth: number) {
    this.isSideBySide.set(innerWidth > sideBySideWidth);
  }

  onToggleSidenav() {
    this.isSidenavOpen.set(!this.isSidenavOpen());
  }
}
