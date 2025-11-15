import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  InjectionToken,
  OnInit,
  signal,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterModule } from '@angular/router';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import {
  COMMAND_CLIENT,
  KbarButtonComponent,
  KbarComponent,
  Search,
} from '@eam-js/components/kbar';
import { NavMenu, provideNavigation } from '@eam-js/components/navigation';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { AuthService } from '@eam-js/core/auth';
import { WINDOW } from '@eam-js/core/common';
import { LoggedInUserMenu } from '@eam-js/users/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { AppCommandBarLinksComponent } from './app-command-bar-links';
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
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatToolbarModule,
    KbarComponent,
    KbarButtonComponent,
    LoggedInUserMenu,
    NavMenu,
    SkeletonComponent,
    AppCommandBarLinksComponent,
  ],
  template: `
    <mat-toolbar class="app-toolbar gap-2">
      <button class="hamburger" mat-button (click)="onToggleSidenav()">
        <mat-icon class="m-0">menu</mat-icon>
      </button>

      @if (isSideBySide()) {
        <a mat-button routerLink="/">
          Enterprise Administration & Management
        </a>
      }

      <div class="flex-grow-1"></div>

      @defer (prefetch on idle) {
        <eamx-kbar>
          <ng-template #quickLinks>
            <app-command-bar-links />
          </ng-template>
        </eamx-kbar>
        <eamx-kbar-button />
      } @placeholder {
        <eamx-skeleton class="mr-2" width="250px" />
      }

      <a mat-button routerLink="blog">Blog</a>

      <logged-in-user-menu
        [user]="user()"
        (signIn)="onSignIn()"
        (signOut)="onSignOut()"
      />
    </mat-toolbar>

    <mat-sidenav-container
      class="app-sidenav-container flex-grow-1"
      (backdropClick)="onToggleSidenav()"
    >
      <mat-sidenav
        class="app-sidenav border-0"
        [mode]="mode()"
        [opened]="isSidenavOpen()"
      >
        <eamx-nav-menu class="mt-3 overflow-hidden" />
      </mat-sidenav>

      <mat-sidenav-content>
        <router-outlet class="root-router-outlet" />
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [
    `
      .app-sidenav-container mat-sidenav {
        --mat-sidenav-container-shape: 0px;
        width: 260px;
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
  private readonly confirmationService = inject(ConfirmationService);
  private readonly authService = inject(AuthService);
  private readonly window = inject(WINDOW);

  protected readonly isSidenavOpen = inject(IS_SIDENAV_OPEN);
  protected readonly isSideBySide = signal(true);
  protected readonly mode = computed(() =>
    this.isSideBySide() ? 'side' : 'over'
  );
  protected readonly user = this.authService.user;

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

  onSignIn() {
    this.authService.signIn();
  }

  onSignOut() {
    this.confirmationService
      .open({
        title: 'Sign Out',
        message: 'Are you sure you want to sign out?',
      })
      .pipe(truthy())
      .subscribe(() => this.authService.signOut());
  }
}
