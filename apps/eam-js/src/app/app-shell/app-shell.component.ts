import {
  ChangeDetectionStrategy,
  Component,
  computed,
  HostListener,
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
import { COMMAND_CLIENT, KbarComponent, Search } from '@eam-js/components/kbar';
import { KbarButtonComponent } from '@eam-js/components/kbar/kbar.component';
import { NavMenuComponent } from '@eam-js/components/navigation';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { WINDOW } from '@eam-js/core';
import { AuthService } from '@eam-js/core/auth';
import { LoggedInUserMenuComponent } from '@eam-js/users/ui';
import { truthy } from '@eam-js/utilities/rxjs';
import { AppCommandBarLinksComponent } from './app-command-bar-links';
import { CustomCommandClient } from './command-client';

export const IS_SIDENAV_OPEN = new InjectionToken('[@eam-js] Sidenav Open', {
  providedIn: 'root',
  factory: () => signal(true),
});

const sideBySideWidth = 992;

@Component({
  imports: [
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatToolbarModule,
    KbarComponent,
    KbarButtonComponent,
    LoggedInUserMenuComponent,
    NavMenuComponent,
    SkeletonComponent,
    AppCommandBarLinksComponent,
  ],
  selector: 'app-shell',
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    Search,
    {
      provide: COMMAND_CLIENT,
      useFactory: () => new CustomCommandClient(),
    },
  ],
})
export class AppShellComponent implements OnInit {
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
    this.onResize(this.window.innerWidth);
    this.matIconRegistry.setDefaultFontSetClass('material-symbols-outlined');
  }

  @HostListener('window:resize', ['$event.target.innerWidth'])
  onResize(width: number) {
    this.isSideBySide.set(width > sideBySideWidth);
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
