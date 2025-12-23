import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  InjectionToken,
  OnInit,
  signal,
} from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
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
    MatToolbarModule,
    Button,
    CommandBar,
    CommandBarButton,
    Icon,
    LoggedInUserMenu,
    NavMenu,
    SkeletonComponent,
    AppCommandBarLinks,
  ],
  template: `
    <mat-toolbar class="app-toolbar gap-2">
      <button class="h-full w-12 cursor-pointer" (click)="onToggleSidenav()">
        <eamx-icon size="s">menu</eamx-icon>
      </button>

      @if (isSideBySide()) {
        <a eamx-button routerLink="/" variant="none">
          Enterprise Administration & Management
        </a>
      }

      <div class="grow"></div>

      @defer (prefetch on idle) {
        <eamx-command-bar>
          <ng-template #quickLinks>
            <app-command-bar-links />
          </ng-template>
        </eamx-command-bar>
        <eamx-command-bar-button />
      } @placeholder (minimum 1s) {
        <eamx-skeleton width="250px" />
      }

      <a eamx-button routerLink="blog" variant="none">Blog</a>

      @defer (prefetch on idle) {
        <logged-in-user-menu />
      } @placeholder (minimum 1s) {
        <eamx-skeleton size="28px" type="circle" />
      }
    </mat-toolbar>

    <mat-sidenav-container
      class="app-sidenav-container grow"
      (backdropClick)="onToggleSidenav()"
    >
      <mat-sidenav
        class="app-sidenav"
        [mode]="mode()"
        [opened]="isSidenavOpen()"
      >
        <eamx-nav-menu class="overflow-hidden" />
      </mat-sidenav>

      <mat-sidenav-content>
        <router-outlet class="root-router-outlet" />
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [
    `
      .app-toolbar.mat-toolbar {
        color: var(--eamx-primary);
        background: var(--eamx-secondary);
        box-shadow: 0 2px 5px 0 rgba(0, 0, 0, 0.3);
        position: fixed;
        top: 0;
        right: 0;
        left: 0;
        padding: 0 16px 0 0;
        z-index: 10;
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
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  private readonly matIconRegistry = inject(MatIconRegistry);
  private readonly window = inject(WINDOW);

  protected readonly isSidenavOpen = inject(IS_SIDENAV_OPEN);
  protected readonly isSideBySide = signal(true);
  protected readonly mode = computed(() =>
    this.isSideBySide() ? 'side' : 'over'
  );

  ngOnInit() {
    this.resize(this.window.innerWidth);
    this.matIconRegistry.setDefaultFontSetClass('material-symbols-outlined');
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
