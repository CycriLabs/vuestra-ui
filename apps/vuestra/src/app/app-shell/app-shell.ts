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
import { BreadcrumbComponent } from '@vuestra/components/breadcrumb';
import { Button } from '@vuestra/components/button';
import {
  COMMAND_CLIENT,
  CommandBar,
  CommandBarButton,
  provideCommandMode,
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
import { registerAppCommands } from './app-commands';
import { CustomCommandClient } from './command-client';
import { CommandsMode } from './commands-mode';
import { PeopleMode } from './people-mode';
import { SearchMode } from './search-mode';
import { SessionEnded } from './session-ended';
import { SignInFailed } from './sign-in-failed';
import { SignOutIncomplete } from './sign-out-incomplete';
import { leaveOnSignOut } from './leave-on-sign-out';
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
    BreadcrumbComponent,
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
    SessionEnded,
    SignInFailed,
    SignOutIncomplete,
  ],
  template: `
    <vx-skip-links [links]="skipLinks()" />

    <vx-sidebar-provider
      class="app-sidebar-provider grow"
      [mobileBreakpoint]="mobileBreakpoint"
      [(open)]="isSidenavOpen"
    >
      @if (isAuthenticated()) {
        <vx-sidebar>
          <!-- only the navigation scrolls, the brand stays -->
          <div class="flex h-full flex-col">
            <div class="app-brand shrink-0">
              <a class="app-brand-link" routerLink="/">
                <span aria-hidden="true" class="app-brand-mark">V</span>
                <span class="text-sm font-bold">Vuestra</span>
              </a>
            </div>
            <nav
              aria-label="Primary"
              class="min-h-0 flex-1 overflow-y-auto"
              id="app-navigation"
              tabindex="-1"
            >
              <vx-nav-menu class="overflow-hidden" />
            </nav>
          </div>
        </vx-sidebar>
      }

      <vx-sidebar-inset>
        <!-- only the page scrolls, the top bar stays -->
        <div class="flex h-full flex-col">
          <header class="app-topbar" id="app-header" tabindex="-1">
            @if (isAuthenticated()) {
              <button
                aria-label="Toggle navigation"
                size="icon-s"
                variant="outline"
                vx-button
                vxSidebarTrigger
              >
                <vx-icon size="s">menu</vx-icon>
              </button>
              <vx-breadcrumb class="min-w-0" />
            } @else {
              <a class="app-brand-link" routerLink="/">
                <span aria-hidden="true" class="app-brand-mark">V</span>
                <span class="text-sm font-bold">Vuestra</span>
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

            <a routerLink="blog" size="sm" variant="none" vx-button>Blog</a>

            <vx-appearance-menu />

            @defer (on immediate) {
              <logged-in-user-menu />
            } @placeholder (minimum 1s) {
              <vx-skeleton size="28px" type="circle" />
            }
          </header>

          @if (signInFailed()) {
            <sign-in-failed class="shrink-0 p-4" />
          } @else if (sessionEnded()) {
            <session-ended class="shrink-0 p-4" />
          } @else if (signOutIncomplete()) {
            <sign-out-incomplete class="shrink-0 p-4" />
          }

          <main class="min-h-0 flex-1" id="main-content" tabindex="-1">
            <router-outlet class="root-router-outlet" />
          </main>
        </div>
      </vx-sidebar-inset>
    </vx-sidebar-provider>
  `,
  styles: [
    `
      /* the side menu and the top bar share one light gray frame */
      .app-topbar {
        display: flex;
        flex-wrap: wrap;
        flex-shrink: 0;
        align-items: center;
        gap: 8px;
        min-height: 52px;
        padding: 6px 16px;
        color: var(--foreground);
        background: var(--sidebar-background);
        border-bottom: 1px solid var(--sidebar-border);
      }

      .app-brand {
        padding: 14px 12px;
        border-bottom: 1px solid var(--sidebar-border);
      }

      .app-brand-link {
        display: flex;
        align-items: center;
        gap: 10px;
        color: var(--foreground);
      }

      .app-brand-mark {
        display: grid;
        place-items: center;
        width: 32px;
        height: 32px;
        border-radius: var(--radius-lg);
        background: var(--primary);
        color: var(--primary-foreground);
        font-size: 0.875rem;
        font-weight: 700;
      }

      /* landmarks only receive focus programmatically via the skip links */
      [tabindex='-1']:focus {
        outline: none;
      }

      .app-sidebar-provider {
        --sidebar-width: 260px;
      }
    `,
  ],
  providers: [
    provideNavigation({ client: CustomNavigationClient }),
    {
      provide: COMMAND_CLIENT,
      useFactory: () => new CustomCommandClient(),
    },
    provideCommandMode(CommandsMode),
    provideCommandMode(SearchMode),
    provideCommandMode(PeopleMode),
  ],
})
export class AppShell {
  private readonly authService = inject(AuthService);
  private readonly sidebar = viewChild(SidebarProvider);

  protected readonly mobileBreakpoint = mobileBreakpoint;
  protected readonly isAuthenticated = this.authService.isAuthenticated;
  protected readonly signInFailed = this.authService.signInFailed;
  protected readonly sessionEnded = this.authService.sessionEnded;
  protected readonly signOutIncomplete = this.authService.signOutIncomplete;
  protected readonly isSidenavOpen = inject(IS_SIDENAV_OPEN);
  protected readonly skipLinks = computed<SkipLink[]>(() => [
    { target: 'main-content', label: 'Skip to main content' },
    ...(this.isAuthenticated() && this.sidebar()?.expanded()
      ? [{ target: 'app-navigation', label: 'Skip to navigation' }]
      : []),
    { target: 'app-header', label: 'Skip to header' },
  ]);

  constructor() {
    registerAppCommands();
    leaveOnSignOut();
  }
}
