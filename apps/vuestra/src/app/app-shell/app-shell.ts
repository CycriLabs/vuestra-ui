import {
  Component,
  computed,
  inject,
  InjectionToken,
  signal,
  viewChild,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { AppearanceMenu } from '@vuestra/components/appearance-menu';
import { Button } from '@vuestra/components/button';
import {
  COMMAND_CLIENT,
  CommandBar,
  CommandBarButton,
} from '@vuestra/components/command-bar';
import { Icon } from '@vuestra/components/icon';
import { NavMenu, provideNavigation } from '@vuestra/components/navigation';
import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@vuestra/components/sidebar';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { SkipLink, SkipLinks } from '@vuestra/components/skip-links';
import { AuthService } from '@vuestra/core/auth';
import { LoggedInUserMenu } from '@vuestra/users/shared';
import { AppCommandBarLinks } from './app-command-bar-links';
import { CustomCommandClient } from './command-client';
import { CustomNavigationClient } from './navigation-client';

export const IS_SIDENAV_OPEN = new InjectionToken('[@vuestra] Sidenav Open', {
  providedIn: 'root',
  factory: () => signal(true),
});

const mobileBreakpoint = 993;

@Component({
  selector: 'app-shell',
  imports: [
    RouterModule,
    AppearanceMenu,
    Button,
    CommandBar,
    CommandBarButton,
    Icon,
    LoggedInUserMenu,
    NavMenu,
    Sidebar,
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
    SkeletonComponent,
    SkipLinks,
    AppCommandBarLinks,
  ],
  template: `
    <vx-skip-links [links]="skipLinks()" />

    <vx-sidebar-provider
      class="app-sidebar-provider grow"
      [mobileBreakpoint]="mobileBreakpoint"
      [(open)]="isSidenavOpen"
    >
      <header class="app-toolbar gap-2" id="app-header" tabindex="-1">
        @if (isAuthenticated()) {
          <button
            aria-label="Toggle navigation"
            class="h-full w-12 cursor-pointer"
            vxSidebarTrigger
          >
            <vx-icon size="s">menu</vx-icon>
          </button>
        }

        @if (isSideBySide()) {
          <a routerLink="/" variant="none" vx-button> Vuestra </a>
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

        <vx-appearance-menu />

        @defer (on immediate) {
          <logged-in-user-menu />
        } @placeholder (minimum 1s) {
          <vx-skeleton size="28px" type="circle" />
        }
      </header>

      @if (isAuthenticated()) {
        <vx-sidebar>
          <nav aria-label="Primary" id="app-navigation" tabindex="-1">
            <vx-nav-menu class="overflow-hidden" />
          </nav>
        </vx-sidebar>
      }

      <vx-sidebar-inset>
        <main class="block h-full" id="main-content" tabindex="-1">
          <router-outlet class="root-router-outlet" />
        </main>
      </vx-sidebar-inset>
    </vx-sidebar-provider>
  `,
  styles: [
    `
      .app-toolbar {
        display: flex;
        align-items: center;
        height: 64px;
        color: var(--primary);
        background: var(--secondary);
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

      .app-sidebar-provider {
        --sidebar-width: 260px;
        --sidebar-border: transparent;
        --sidebar-shadow:
          0 2px 2px 0 rgba(0, 0, 0, 0.14), 0 3px 1px -2px rgba(0, 0, 0, 0.2),
          0 1px 5px 0 rgba(0, 0, 0, 0.12);
        --sidebar-mobile-shadow: var(--sidebar-shadow);
      }
    `,
  ],
  providers: [
    provideNavigation({ client: CustomNavigationClient }),
    {
      provide: COMMAND_CLIENT,
      useFactory: () => new CustomCommandClient(),
    },
  ],
})
export class AppShell {
  private readonly sidebar = viewChild(SidebarProvider);

  protected readonly mobileBreakpoint = mobileBreakpoint;
  protected readonly isAuthenticated = inject(AuthService).isAuthenticated;
  protected readonly isSidenavOpen = inject(IS_SIDENAV_OPEN);
  protected readonly isSideBySide = computed(() => !this.sidebar()?.isMobile());
  protected readonly skipLinks = computed<SkipLink[]>(() => [
    { target: 'main-content', label: 'Skip to main content' },
    ...(this.isAuthenticated() && this.sidebar()?.expanded()
      ? [{ target: 'app-navigation', label: 'Skip to navigation' }]
      : []),
    { target: 'app-header', label: 'Skip to header' },
  ]);
}
